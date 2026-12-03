import dedent from 'dedent';
import _ from 'lodash';
import {
  getOtoroshiConfig,
  ngDisableOperator,
  ngEnableOperator,
  rebootOperator,
  rebuildOperator,
  versionCheck,
  versionUpdate,
} from '../clever-client/operators.js';
import { config } from '../config/config.js';
import { Logger } from '../logger.js';
import { findAddonsByAddonProvider } from '../models/ids-resolver.js';
import * as Operator from '../models/operator.js';
import { sendToApi } from '../models/send-to-api.js';
import { openBrowser } from '../models/utils.js';
import { AI_AGENT } from './ai-agent.js';
import { printItemsByOwner } from './print-items-by-owner.js';
import { confirm, selectAnswer } from './prompts.js';
import { styleText } from './style-text.js';

/**
 * Check the version of an operator
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @param {string} format The output format
 * @returns {Promise<void>}
 */
export async function operatorCheckVersion(provider, addonIdOrName, format) {
  const realId = await Operator.getSingleRealId(addonIdOrName);
  const name = getDisplayName(addonIdOrName);
  const versions = await versionCheck({ provider, realId }).then(sendToApi);

  switch (format) {
    case 'json':
      Logger.printJson(versions);
      break;
    case 'human':
    default:
      if (!versions.needUpdate) {
        Logger.printSuccess(`${styleText('green', name)} is up-to-date (${styleText('green', versions.installed)})`);
      } else {
        Logger.println(dedent`
          🔄 ${styleText('red', name)} is outdated
             • Installed version: ${styleText('red', versions.installed)}
             • Latest version: ${styleText('green', versions.latest)}
        `);
        Logger.println();

        if (AI_AGENT != null) {
          Logger.println(
            `To update it, once the user has agreed: clever ${provider} version update ${realId} --target ${versions.latest}`,
          );
          break;
        }

        await confirm(
          `Do you want to update it to ${styleText('green', versions.latest)} now?`,
          'No confirmation, aborting version update',
        );

        await versionUpdate({ provider, realId }, { targetVersion: versions.latest }).then(sendToApi);
        Logger.printSuccess(`${styleText('green', name)} is up-to-date and being rebuilt…`);
      }
      break;
  }
}

/**
 * Update the version of an operator
 * @param {string} provider The operator's provider
 * @param {string} askedVersion The version to update to
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorUpdateVersion(provider, askedVersion, addonIdOrName) {
  const realId = await Operator.getSingleRealId(addonIdOrName);
  const name = getDisplayName(addonIdOrName);

  const versions = await versionCheck({ provider, realId }).then(sendToApi);

  const targetVersion =
    askedVersion ??
    (await selectAnswer(
      `Which version do you want to update ${styleText('blue', name)} to, current is ${styleText('blue', versions.installed)}?`,
      versions.available.reverse(),
      'Use --target <version> to update directly.',
    ));

  if (!versions.available.includes(targetVersion)) {
    throw new Error(`Version ${styleText('red', targetVersion)} is not available`);
  }

  if (versions.installed === targetVersion) {
    Logger.printSuccess(`${styleText('green', name)} is already at version ${styleText('green', targetVersion)}`);
    return;
  }

  await versionUpdate({ provider, realId }, { targetVersion }).then(sendToApi);
  Logger.printSuccess(`${styleText('green', name)} updated to ${styleText('green', targetVersion)} and being rebuilt…`);
}

/**
 * Unlink an operator from a Network Group
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 * @throws {Error} If the Network Group feature is already disabled
 */
export async function operatorNgDisable(provider, addonIdOrName) {
  const name = getDisplayName(addonIdOrName);
  const operator = await Operator.getDetails(provider, addonIdOrName);
  if (!operator.features.networkGroup?.id) {
    throw new Error(`Network Group is already disabled on ${styleText('red', name)}`);
  }

  await ngDisableOperator({ provider, realId: operator.resourceId }).then(sendToApi);
  Logger.println(`Disabling Network Group on ${styleText('blue', name)}…`);

  await operatorPrint(provider, addonIdOrName);
}

/**
 * Link an operator to a Network Group
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 * @throws {Error} If the Network Group feature is already enabled
 */
export async function operatorNgEnable(provider, addonIdOrName) {
  const name = getDisplayName(addonIdOrName);
  const operator = await Operator.getDetails(provider, addonIdOrName);

  if (operator.features.networkGroup?.id) {
    throw new Error(`Network Group is already enabled on ${styleText('red', name)}`);
  }

  await ngEnableOperator({ provider, realId: operator.resourceId }).then(sendToApi);
  Logger.println(`Enabling Network Group on ${styleText('blue', name)}…`);

  await operatorPrint(provider, addonIdOrName);
}

/**
 * List all operators for a given provider
 * @param {string} provider The operator's provider
 * @param {string} format The output format
 * @returns {Promise<void>}
 */
export async function operatorList(provider, format) {
  const deployed = await findAddonsByAddonProvider(provider);
  const providerName = _.capitalize(provider.replace('addon-', ''));
  switch (format) {
    case 'json': {
      const operatorsPerOwner = Object.groupBy(deployed, (o) => o.ownerId);
      Logger.printJson(operatorsPerOwner);
      break;
    }
    case 'human':
    default:
      printItemsByOwner(deployed, {
        itemName: `${providerName} operator`,
        emptyCommand: `clever addon create ${providerName.toLocaleLowerCase()}`,
        getItemId: (o) => o.realId,
      });
      break;
  }
}

/**
 * Open an operator dashboard in the Clever Cloud Console in the browser
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorOpen(provider, addonIdOrName) {
  const operator = await Operator.getDetails(provider, addonIdOrName);
  await openBrowser(
    `${config.get('GOTO_URL')}/${operator.addonId}`,
    `Opening ${styleText('blue', operator.addonId)} in the browser…`,
  );
}

/**
 * Open the Logs section of an operator application in the Clever Cloud Console
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorOpenLogs(provider, addonIdOrName) {
  const operator = await Operator.getDetails(provider, addonIdOrName);
  await openBrowser(
    `/organisations/${operator.ownerId}/applications/${operator.resources.entrypoint}/logs`,
    `Opening ${styleText('blue', operator.addonId)} logs in the browser…`,
  );
}

/**
 * Open an operator Web UI in the browser
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorOpenWebUi(provider, addonIdOrName) {
  const operator = await Operator.getDetails(provider, addonIdOrName);
  await openBrowser(operator.accessUrl, `Opening ${styleText('blue', operator.addonId)} web UI in the browser…`);
}

/**
 * Open an Otoroshi Swagger UI in the browser
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorOpenSwaggerUi(addonIdOrName) {
  const operator = await Operator.getDetails('otoroshi', addonIdOrName);
  await openBrowser(
    operator.api.swaggerUrl,
    `Opening ${styleText('blue', operator.addonId)} Swagger UI in the browser…`,
  );
}

/**
 * Reboot an operator
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorReboot(provider, addonIdOrName) {
  const name = getDisplayName(addonIdOrName);
  const realId = await Operator.getSingleRealId(addonIdOrName);
  await rebootOperator({ provider, realId }).then(sendToApi);
  Logger.println(`🔄 Restarting ${styleText('blue', name)}…`);
}

/**
 * Rebuild an operator
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @returns {Promise<void>}
 */
export async function operatorRebuild(provider, addonIdOrName) {
  const name = getDisplayName(addonIdOrName);
  const realId = await Operator.getSingleRealId(addonIdOrName);
  await rebuildOperator({ provider, realId }).then(sendToApi);
  Logger.println(`🔄 Rebuilding ${styleText('blue', name)}…`);
}

/**
 * Print the details of an operator
 * @param {string} provider The operator's provider
 * @param {{ addon_name?: string, operator_id?: string, addon_id?: string }} addonIdOrName The operator's name or ID
 * @param {string} format The output format
 * @returns {void}
 */
export async function operatorPrint(provider, addonIdOrName, format = 'human') {
  const operator = await Operator.getDetails(provider, addonIdOrName);

  if (provider === 'otoroshi' && format === 'otoroshictl') {
    const otoroshiConfig = await getOtoroshiConfig({ realId: operator.resourceId }).then(sendToApi);

    Logger.println(otoroshiConfig);
    return;
  }

  const dataToPrint = {
    Name: operator.name,
    ID: operator.resourceId,
    Owner: operator.ownerId,
  };

  dataToPrint.Version =
    provider === 'matomo'
      ? `${operator.version} (PHP ${operator.phpVersion})`
      : `${operator.version} (Java ${operator.javaVersion})`;

  dataToPrint['Access URL'] = operator.accessUrl;

  if (provider === 'otoroshi') {
    dataToPrint['Swagger URL'] = operator.api.swaggerUrl;
    dataToPrint['API endpoint'] = operator.api.url;
  }

  if (['otoroshi', 'keycloak'].includes(provider)) {
    dataToPrint['Network Group'] = operator.features.networkGroup?.id ?? false;
  }

  switch (format) {
    case 'json':
      Logger.printJson(operator);
      break;
    case 'human':
    default:
      console.table(dataToPrint);
      break;
  }
}

function getDisplayName(addonIdOrName) {
  return addonIdOrName.addon_name ?? addonIdOrName.operator_id ?? addonIdOrName.addon_id;
}
