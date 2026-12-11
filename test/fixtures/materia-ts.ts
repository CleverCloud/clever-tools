import { ADDON_MATERIA_TS } from './addon.ts';
import { USER_SELF } from './user.ts';

/** Materia TS add-on as returned by `GET /tenants/{id}/materiats/{materiaTsId}`. */
export interface RawMateriaTs {
  resourceId: string;
  addonId: string;
  ownerId: string;
  plan: string;
  maxActiveSeries: number;
  maxPointsPerDay: number;
  warp10Cluster: { version: string | null; location: string | null };
  tokenRenewalPeriod: string;
}

/** `ADDON_MATERIA_TS` (owned by `USER_SELF`), as the Materia TS API returns it. */
export const MATERIA_TS = {
  resourceId: ADDON_MATERIA_TS.realId,
  addonId: ADDON_MATERIA_TS.id,
  ownerId: USER_SELF.id,
  plan: 'BASE',
  maxActiveSeries: 10000,
  maxPointsPerDay: 86400,
  warp10Cluster: { version: '3.5.0.16', location: 'region_aad32a21-24f8-40b3-a750-baab218d927b' },
  tokenRenewalPeriod: 'P1D',
} satisfies RawMateriaTs;
