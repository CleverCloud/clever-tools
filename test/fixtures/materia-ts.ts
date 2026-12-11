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

/** One quota of `GET /tenants/{id}/materiats/{materiaTsId}/usage`. */
export interface RawMateriaTsQuotaUsage {
  used: number | null;
  limit: number;
  measuredAt: string | null;
}

/** Body of `GET /tenants/{id}/materiats/{materiaTsId}/usage`. */
export interface RawMateriaTsUsage {
  activeSeries: RawMateriaTsQuotaUsage;
  pointsPerDay: RawMateriaTsQuotaUsage;
}

/** Bounds of one quota in `GET /materiats/quotas`. */
export interface RawMateriaTsOptionBounds<T> {
  min: T;
  max: T;
  default: T;
}

/** Body of `GET /materiats/quotas`. */
export interface RawMateriaTsQuotaBounds {
  maxActiveSeries: RawMateriaTsOptionBounds<number>;
  maxPointsPerDay: RawMateriaTsOptionBounds<number>;
  tokenRenewalPeriod: RawMateriaTsOptionBounds<string>;
}

/** Token as returned by `GET /tenants/{id}/materiats/{materiaTsId}/tokens`. */
export interface RawMateriaTsToken {
  id: string;
  kind: 'READ' | 'WRITE';
  name: string | null;
  description: string | null;
  tags: Array<string>;
  managed: boolean;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  createdAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  labels: Record<string, string>;
  token: string;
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

/** Usage of `MATERIA_TS`, as returned by `GET /tenants/{id}/materiats/{materiaTsId}/usage`. */
export const MATERIA_TS_USAGE = {
  activeSeries: { used: 25, limit: 10000, measuredAt: '2026-01-01T00:20:00Z' },
  pointsPerDay: { used: 0, limit: 86400, measuredAt: '2026-01-01T00:20:00Z' },
} satisfies RawMateriaTsUsage;

/** Bounds of the Materia TS quotas, as returned by `GET /materiats/quotas`. */
export const MATERIA_TS_QUOTA_BOUNDS = {
  maxActiveSeries: { min: 100, max: 1000000, default: 10000 },
  maxPointsPerDay: { min: 1, max: 50000000, default: 86400 },
  tokenRenewalPeriod: { min: 'PT24H', max: 'PT360H', default: 'P1D' },
} satisfies RawMateriaTsQuotaBounds;

/** The managed write token of `MATERIA_TS`, renewed by the platform. */
export const MATERIA_TS_TOKEN_MANAGED_WRITE = {
  id: 'tsToken_00000000-0000-4000-8000-000000000900',
  kind: 'WRITE',
  name: null,
  description: null,
  tags: [],
  managed: true,
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00Z',
  expiresAt: '2026-01-31T00:00:00Z',
  revokedAt: null,
  labels: {},
  token: 'fake-managed-write-token',
} satisfies RawMateriaTsToken;

/** A read token a customer created on `MATERIA_TS`, restricted to a label. */
export const MATERIA_TS_TOKEN_GRAFANA = {
  id: 'tsToken_00000000-0000-4000-8000-000000000901',
  kind: 'READ',
  name: 'grafana',
  description: 'Dashboards',
  tags: ['monitoring'],
  managed: false,
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:10:00Z',
  expiresAt: '2026-01-15T00:10:00Z',
  revokedAt: null,
  labels: { env: 'prod' },
  token: 'fake-grafana-read-token',
} satisfies RawMateriaTsToken;
