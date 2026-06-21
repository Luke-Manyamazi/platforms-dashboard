export interface PlatformMetric {
  label: string;
  value: string | number;
}

export interface PlatformProject {
  name: string;
  url?: string;
  status?: 'ok' | 'error' | 'warning' | 'inactive';
  meta?: string;
}

export type PlatformStatus = 'ok' | 'error' | 'warning' | 'unconfigured';

export interface PlatformData {
  id: string;
  name: string;
  status: PlatformStatus;
  statusMessage: string;
  metrics: PlatformMetric[];
  projects?: PlatformProject[];
  projectsLabel?: string;
  url: string;
  color: string;
  lastChecked: string;
}

export function unconfigured(
  id: string, name: string, url: string, color: string,
  envVar: string
): PlatformData {
  return {
    id, name, url, color,
    status: 'unconfigured',
    statusMessage: `Set ${envVar} to connect`,
    metrics: [],
    lastChecked: new Date().toISOString(),
  };
}

export function failed(
  id: string, name: string, url: string, color: string,
  message: string
): PlatformData {
  return {
    id, name, url, color,
    status: 'error',
    statusMessage: message,
    metrics: [],
    lastChecked: new Date().toISOString(),
  };
}

export function deployState(state: string | undefined): PlatformProject['status'] {
  const s = (state ?? '').toUpperCase();
  if (s === 'READY' || s === 'OK' || s === 'ACTIVE') return 'ok';
  if (s === 'ERROR' || s === 'FAILED' || s === 'CANCELED') return 'error';
  if (s === 'BUILDING' || s === 'QUEUED' || s === 'INITIALIZING' || s === 'DEPLOYING') return 'warning';
  return 'inactive';
}
