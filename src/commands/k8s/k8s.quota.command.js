import { defineCommand } from '../../lib/define-command.js';
import { k8sGetQuota, k8sListUsage } from '../../lib/k8s.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';

const BYTES_PER_GB = 1000 ** 3;
// The API gives decimal (KB, MB…) and binary (KiB, MiB…) units
const UNIT_TO_BYTES = {
  B: 1,
  KB: 1000,
  MB: 1000 ** 2,
  GB: 1000 ** 3,
  TB: 1000 ** 4,
  PB: 1000 ** 5,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
  PiB: 1024 ** 5,
};

export const k8sQuotaCommand = defineCommand({
  description:
    'Get the Kubernetes quota of an organisation, its usage by control planes and node groups, and what remains',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [],
  async handler(options) {
    const { format, org: orgIdOrName } = options;
    const [quota, usageItems] = await Promise.all([k8sGetQuota(orgIdOrName), k8sListUsage(orgIdOrName)]);

    // The API always gives both ceilings, filling a missing one with the platform default
    const cpuQuota = quota.quotas?.find((i) => i.type === 'MillivCPUMaxLimit');
    const ramQuota = quota.quotas?.find((i) => i.type === 'RamMaxUsage');
    if (cpuQuota == null || ramQuota == null) {
      const missing = [cpuQuota == null && 'CPU', ramQuota == null && 'RAM'].filter(Boolean).join(' and ');
      throw new Error(`The API returned no Kubernetes ${missing} quota for this organisation`);
    }
    const usedMillicores = usageItems.reduce((sum, i) => sum + i.cpuMillicores, 0);
    const usedBytes = usageItems.reduce((sum, i) => sum + i.ramBytes, 0);

    switch (format) {
      case 'json': {
        // In vCPUs and decimal GB, as the API counts them
        const ramQuotaBytes = Math.round(ramToBytes(ramQuota.information));
        Logger.printJson({
          cpu: {
            unit: 'vCPU',
            quota: cpuQuota.maximum / 1000,
            used: usedMillicores / 1000,
            remaining: (cpuQuota.maximum - usedMillicores) / 1000,
          },
          ram: {
            unit: 'GB',
            quota: ramQuotaBytes / BYTES_PER_GB,
            used: usedBytes / BYTES_PER_GB,
            remaining: (ramQuotaBytes - usedBytes) / BYTES_PER_GB,
          },
        });
        break;
      }
      case 'human':
      default: {
        const ramQuotaBytes = ramToBytes(ramQuota.information);
        console.table({
          'Max CPU': {
            Quota: `${cpuQuota.maximum / 1000} vCPU`,
            Usage: `${usedMillicores / 1000} vCPU`,
            Remaining: `${(cpuQuota.maximum - usedMillicores) / 1000} vCPU`,
          },
          'Max RAM': {
            Quota: `${formatGb(ramQuotaBytes)} GB`,
            Usage: `${formatGb(usedBytes)} GB`,
            Remaining: `${formatGb(ramQuotaBytes - usedBytes)} GB`,
          },
        });
        break;
      }
    }
  },
});

function ramToBytes({ number, unit }) {
  const bytesPerUnit = UNIT_TO_BYTES[unit];
  if (bytesPerUnit == null) {
    throw new Error(`Unknown RAM unit in the Kubernetes quota: ${unit}`);
  }
  return number * bytesPerUnit;
}

function formatGb(bytes) {
  return Math.round((bytes / BYTES_PER_GB) * 100) / 100;
}
