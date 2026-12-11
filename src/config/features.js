import dedent from 'dedent';
import { z } from 'zod';
import { readJsonSync, writeJson } from '../lib/fs.js';
import { Logger } from '../logger.js';
import { config } from './config.js';

/**
 * @typedef {object} ExperimentalFeature
 * @property {'beta'|'stable'} status
 * @property {boolean} defaultValue - Value used when the feature is not explicitly set by the user
 * @property {string} description
 * @property {string} [instructions]
 */

/** @type {Record<string, ExperimentalFeature>} */
export const EXPERIMENTAL_FEATURES = {
  'system-git': {
    status: 'stable',
    defaultValue: true,
    description: 'Use system git instead of the pure JS implementation for git operations',
    instructions: dedent`
      This feature switches from the pure JS implementation to using
      the git installed on your system. It is enabled by default since v5.0.0.

      Requirements:
        - git must be installed and available in your PATH

      Disable it to fall back to the previous pure JS implementation:
        clever features disable system-git
    `,
  },
  es: {
    status: 'beta',
    defaultValue: false,
    description: 'Deploy and manage Elasticsearch clusters on Clever Cloud',
    instructions: dedent`
      - Create an Elasticsearch cluster:
          clever es create my-cluster --plan M --es-version 9
          clever es create my-cluster --plan M --nodes 3 --es-version 9 --network-group my-ng --watch

      - List Elasticsearch clusters:
          clever es list

      - Get details about an Elasticsearch cluster, with its credentials:
          clever es get my-cluster
          clever es get my-cluster --with-credentials

      - Delete an Elasticsearch cluster:
          clever es delete my-cluster
    `,
  },
  k8s: {
    status: 'beta',
    defaultValue: false,
    description: 'Deploy and manage Kubernetes clusters on Clever Cloud',
    instructions: dedent`
      - Create a Kubernetes cluster:
          clever k8s create my-cluster
          clever k8s create my-cluster --org myOrg

      - List Kubernetes clusters:
          clever k8s list

      - Get details about a Kubernetes cluster:
          clever k8s get my-cluster

      - Get kubeconfig file for a Kubernetes cluster:
          clever k8s get-kubeconfig my-cluster
          (umask 077 && clever k8s get-kubeconfig my-cluster > my-cluster.kubeconfig)

      - Enable persistent storage on a Kubernetes cluster:
          clever k8s update my-cluster --enable-persistent-storage

      - Add a node group to a Kubernetes cluster:
          clever k8s nodegroups create my-cluster workers XS:3

      - Delete a Kubernetes cluster:
          clever k8s delete my-cluster

      Learn more about Clever Kubernetes: ${config.get('DOC_URL')}/deploy/kubernetes/
    `,
  },
  ng: {
    status: 'beta',
    defaultValue: false,
    description: 'Manage Network Groups to manage applications, add-ons, external peers through a WireGuard network',
    instructions: dedent`
      - Create a Network Group:
          clever ng create myNG
      - Create a Network Group with members (application, database add-on):
          clever ng create myNG --link app_xxx,postgresql_xxx
      - List Network Groups:
          clever ng
      - Delete a Network Group:
          clever ng delete myNG
      - (Un)Link an application or a database add-on to an existing Network Group:
          clever ng link app_xxx myNG
          clever ng unlink postgresql_xxx myNG
      - Get the WireGuard configuration of a peer:
          clever ng get-config peerIdOrLabel myNG
      - Get details about a Network Group, a member or a peer:
          clever ng get myNg
          clever ng get app_xxx
          clever ng get peerId
          clever ng get memberLabel
      - Search Network Groups, members or peers:
          clever ng search myQuery

      Learn more about Network Groups: ${config.get('DOC_URL')}/develop/network-groups/
    `,
  },
  operators: {
    status: 'beta',
    defaultValue: false,
    description: 'Manage operators and their features such as Keycloak, Matomo, Metabase, Otoroshi',
    instructions: dedent`
      clever keycloak
      clever keycloak get keycloak_xxx
      clever keycloak ng enable myKeycloak

      clever metabase version check myMetabase
      clever metabase version update myMetabase 0.53

      clever matomo open myMatomo
      clever otoroshi open logs myOtoroshi
    `,
  },
  tags: {
    status: 'beta',
    defaultValue: false,
    description: 'Manage the tags of applications, add-ons, Kubernetes clusters, Network Groups and members',
    instructions: dedent`
      - List the tags of a resource:
          clever tags list app_xxx
          clever tags list addon_xxx
      - Add or remove a tag:
          clever tags add app_xxx myTag
          clever tags remove kubernetes_xxx myTag
      - Remove all the tags of a resource:
          clever tags remove-all postgresql_xxx

      The type of the resource is detected from its ID. On an SFTP application,
      add, remove and remove-all also change the tags of its FS bucket add-on.
      Tags of Network Groups can only be listed for now.

      - Manage the tags of an organisation member: a manager or a developer
        carrying tags only sees the resources sharing one of them:
          clever members tags list myOrg member@example.com
          clever members tags add myOrg member@example.com project:foo
      - See the tags of every member, in a TAGS column, or only the members
        carrying a tag:
          clever members list myOrg
          clever members list myOrg --tag project:foo

      This flag also shows --tag on applications list, addon list, members
      list, create and addon create: the k8s and ng commands, behind their own
      flags, already have it.
    `,
  },
  terraform: {
    status: 'beta',
    defaultValue: false,
    description: 'Generate Terraform import blocks for existing applications and add-ons',
    instructions: dedent`
      - Generate the import blocks of a personal space or of an organisation:
          clever terraform generate
          clever terraform generate --org myOrg
      - Generate the import blocks of an application, or of the resources with a tag:
          clever terraform generate --app myApp
          clever terraform generate --tag myTag
      - Save them in a file of your Terraform configuration:
          clever terraform generate > imports.tf

      Learn more about the Terraform provider: ${config.get('DOC_URL')}/tools/terraform/
    `,
  },
  ts: {
    status: 'beta',
    defaultValue: false,
    description: 'List and show Materia TS add-ons, manage their quotas and tokens, read their statistics',
    instructions: dedent`
      - List the Materia TS add-ons, then show one, with its endpoint and Warp 10 version:
          clever ts list
          clever ts get myTS
      - Read its statistics of the last day, step by step:
          clever ts stats myTS --since 1d
      - Show the quotas of a Materia TS add-on, and how much of them it uses:
          clever ts quota myTS
      - Change them:
          clever ts quota set myTS --max-active-series 50000 --max-points-per-day 172800
      - List the tokens of the add-on:
          clever ts tokens myTS
      - Create a token, which only reads the series carrying a label:
          clever ts tokens create myTS --kind read --name grafana --label env=prod
      - Revoke a token:
          clever ts tokens revoke myTS tsToken_00000000-0000-0000-0000-000000000000
      - Renew the managed tokens two days before they expire:
          clever ts tokens renewal set myTS P2D

      Learn more about Materia TS: ${config.get('DOC_URL')}/deploy/databases/materia-ts/
    `,
  },
};

const FeaturesConfigSchema = z
  .object(Object.fromEntries(Object.keys(EXPERIMENTAL_FEATURES).map((key) => [key, z.boolean()])))
  .partial();

/**
 * @typedef {z.infer<typeof FeaturesConfigSchema>} FeaturesConfig
 */

/**
 * The features explicitly set by the user, loaded synchronously at startup.
 * @type {FeaturesConfig}
 */
let userFeatures = loadFeatures();

/**
 * Reads and parses the features file.
 * Returns an empty object if the file doesn't exist or is invalid.
 * @returns {FeaturesConfig} The features configuration object
 */
function loadFeatures() {
  const filePath = config.get('EXPERIMENTAL_FEATURES_FILE');
  Logger.debug(`Load features configuration from ${filePath}`);
  const rawFeatures = readJsonSync(filePath);
  if (rawFeatures == null) {
    return {};
  }
  const parsed = FeaturesConfigSchema.safeParse(rawFeatures);
  if (!parsed.success) {
    Logger.info(`Invalid features format in ${filePath}`);
    return {};
  }
  return parsed.data;
}

/**
 * Sets an experimental feature to the specified value.
 * Creates the configuration directory and features file if they don't exist,
 * then reloads the in-memory configuration.
 * @param {string} feature - The name of the feature to set
 * @param {boolean} value - The value to set for the feature
 * @returns {Promise<void>}
 * @throws {Error} If the features file cannot be written
 */
export async function setFeature(feature, value) {
  const filePath = config.get('EXPERIMENTAL_FEATURES_FILE');
  const newFeatures = { ...userFeatures, [feature]: value };
  try {
    await writeJson(filePath, newFeatures, { mode: 0o700 });
  } catch {
    throw new Error(`Cannot write experimental features configuration to ${filePath}`);
  }
  userFeatures = loadFeatures();
}

/**
 * Checks if an experimental feature is enabled.
 * Falls back to the feature's `defaultValue` when the user hasn't set it explicitly.
 * @param {string} feature - The name of the feature to check
 * @returns {boolean} True if the feature is enabled
 */
export function isFeatureEnabled(feature) {
  return userFeatures[feature] ?? EXPERIMENTAL_FEATURES[feature]?.defaultValue ?? false;
}

/**
 * Lists all experimental features with their current status.
 * @returns {Array<{ id: string, status: string, description: string, instructions?: string, enabled: boolean }>}
 */
export function getAllFeatures() {
  return Object.entries(EXPERIMENTAL_FEATURES).map(([id, feature]) => ({
    id,
    ...feature,
    enabled: isFeatureEnabled(id),
  }));
}
