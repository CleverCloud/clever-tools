import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ES_CLUSTER_PROVISIONING } from '../../../test/fixtures/elasticsearch.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`;
const CREATED_LINE = `✓ Cluster my-es-staging (${ES_CLUSTER_PROVISIONING.id}) created, deployment in progress`;
const BODY_M_9 = { name: 'my-es-staging', plan: 'M', numberOfNodes: 3, version: { major: 9 } };
const HINT = `You can get its information with clever es get ${ES_CLUSTER_PROVISIONING.id} --org "${ORGANISATION_FOO.id}"`;

describe('clever es create', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with the plan and a major version, should create the cluster with 3 nodes and print how to get it', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9',
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${CREATED_LINE}

          ${HINT}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        {
          method: 'POST',
          path: CLUSTERS_PATH,
          headers: { 'content-type': 'application/json' },
          body: BODY_M_9,
        },
      ]);
    });

    it('with a partial version, a number of nodes and a Network Group ID, should send them in the body', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'L',
        '--nodes',
        '5',
        '--es-version',
        '9.4',
        '--network-group',
        ES_CLUSTER_PROVISIONING.networkGroupId,
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutText: `${CREATED_LINE}\n\n${HINT}` });
      assertApiCalls(await apiMock.getCalls(), [
        {
          method: 'POST',
          path: CLUSTERS_PATH,
          body: {
            name: 'my-es-staging',
            plan: 'L',
            numberOfNodes: 5,
            version: { major: 9, minor: 4 },
            networkGroupId: ES_CLUSTER_PROVISIONING.networkGroupId,
          },
        },
      ]);
    });

    it('with a full version, should send the major, minor and patch in the body', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9.4.9',
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutText: `${CREATED_LINE}\n\n${HINT}` });
      assertApiCalls(await apiMock.getCalls(), [
        {
          method: 'POST',
          path: CLUSTERS_PATH,
          body: { name: 'my-es-staging', plan: 'M', numberOfNodes: 3, version: { major: 9, minor: 4, patch: 9 } },
        },
      ]);
    });

    it('with a Network Group label, should resolve it to the Network Group ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `/v4/networkgroups/organisations/${ORGANISATION_FOO.id}/networkgroups/search`, 200, [
        { id: ES_CLUSTER_PROVISIONING.networkGroupId, label: 'es-alpha', type: 'NetworkGroup' },
      ]);
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9',
        '--network-group',
        'es-alpha',
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutText: `${CREATED_LINE}\n\n${HINT}` });
      assertApiCalls(await apiMock.getCalls(), [
        {
          method: 'GET',
          path: `/v4/networkgroups/organisations/${ORGANISATION_FOO.id}/networkgroups/search`,
          query: { query: 'es-alpha' },
        },
        {
          method: 'POST',
          path: CLUSTERS_PATH,
          body: {
            name: 'my-es-staging',
            plan: 'M',
            numberOfNodes: 3,
            version: { major: 9 },
            networkGroupId: ES_CLUSTER_PROVISIONING.networkGroupId,
          },
        },
      ]);
    });

    it('with no --org, should create the cluster in the personal space and not suggest --org', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond(
        'POST',
        `/v4/elasticsearch/organisations/${USER_SELF.id}/clusters`,
        201,
        ES_CLUSTER_PROVISIONING,
      );

      const result = await runClever(['es', 'create', 'my-es-staging', '--plan', 'M', '--es-version', '9']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${CREATED_LINE}

          You can get its information with clever es get ${ES_CLUSTER_PROVISIONING.id}
        `,
      });
    });

    it('with --watch and a cluster already deployed, should print the success without polling', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, { ...ES_CLUSTER_PROVISIONING, deploymentStatus: 'deployed' });

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9',
        '--org',
        ORGANISATION_FOO.id,
        '--watch',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${CREATED_LINE}

          ✓ Cluster my-es-staging (${ES_CLUSTER_PROVISIONING.id}) deployed successfully

          ${HINT}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'POST', path: CLUSTERS_PATH, body: BODY_M_9 }]);
    });

    it('with -w and a cluster that is still provisioning, should wait 10 seconds, poll it and print the success', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_PROVISIONING.id}`, 200, {
        ...ES_CLUSTER_PROVISIONING,
        deploymentStatus: 'deployed',
      });

      const result = await runClever(
        ['es', 'create', 'my-es-staging', '--plan', 'M', '--es-version', '9', '--org', ORGANISATION_FOO.id, '-w'],
        { timeout: 60_000 },
      );

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${CREATED_LINE}
          ⏳ Cluster status: provisioning. Waiting for 10s before checking again...

          ✓ Cluster my-es-staging (${ES_CLUSTER_PROVISIONING.id}) deployed successfully

          ${HINT}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'POST', path: CLUSTERS_PATH, body: BODY_M_9 },
        { method: 'GET', path: `${CLUSTERS_PATH}/${ES_CLUSTER_PROVISIONING.id}` },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with no name, should print a usage error and not call the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });

      const result = await runClever(['es', 'create', '--plan', 'M', '--es-version', '9']);

      assertCleverResult(result, { exitCode: 1, usageError: 'cluster-name: missing value' });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with no --plan, should print a usage error and not call the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });

      const result = await runClever(['es', 'create', 'my-es-staging', '--es-version', '9']);

      assertCleverResult(result, { exitCode: 1, usageError: 'plan: missing value' });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with no --es-version, should print a usage error and not call the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });

      const result = await runClever(['es', 'create', 'my-es-staging', '--plan', 'M']);

      assertCleverResult(result, { exitCode: 1, usageError: 'es-version: missing value' });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with an --es-version that is not a version, should print a usage error and not call the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });

      const result = await runClever(['es', 'create', 'my-es-staging', '--plan', 'M', '--es-version', 'latest']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError:
          'es-version: Invalid version latest, use a major, major.minor or major.minor.patch version (e.g.: 9, 9.4, 9.4.9)',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('Blocking API state', () => {
    it('with --watch and a cluster that ends up halted, should print the error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 201, { ...ES_CLUSTER_PROVISIONING, deploymentStatus: 'halted' });

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9',
        '--org',
        ORGANISATION_FOO.id,
        '--watch',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: CREATED_LINE,
        stderrMatch: new RegExp(`Cluster my-es-staging \\(${ES_CLUSTER_PROVISIONING.id}\\) deployment halted`),
      });
    });

    it('with a Network Group label matching no Network Group, should print an error and not create the cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond(
        'GET',
        `/v4/networkgroups/organisations/${ORGANISATION_FOO.id}/networkgroups/search`,
        200,
        [],
      );
      await apiMock.respond('POST', CLUSTERS_PATH, 201, ES_CLUSTER_PROVISIONING);

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'M',
        '--es-version',
        '9',
        '--network-group',
        'unknown-ng',
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /Network Group unknown-ng not found/ });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'POST', path: CLUSTERS_PATH }), []);
    });
  });

  describe('HTTP errors', () => {
    it('with an unknown plan, should print the API error with the available plans and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('POST', CLUSTERS_PATH, 400, {
        code: 'clever.core.bad-request',
        error: 'Elasticsearch plan ZZ is not supported',
        context: {
          fields: { plan: { value: 'ZZ', reason: 'Available plans: M, L, XL, 2XL, 3XL, 4XL, 5XL' } },
          type: 'MultipleFields',
        },
      });

      const result = await runClever([
        'es',
        'create',
        'my-es-staging',
        '--plan',
        'ZZ',
        '--es-version',
        '9',
        '--org',
        ORGANISATION_FOO.id,
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch: /Elasticsearch plan ZZ is not supported[\s\S]*Available plans: M, L, XL, 2XL, 3XL, 4XL, 5XL/,
      });
    });
  });
});
