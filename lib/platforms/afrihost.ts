import type { PlatformData } from './types';
import { failed } from './types';

const META = { id: 'afrihost', name: 'Afrihost', url: 'https://my.afrihost.com', color: '#1E3A8A' };

export async function fetchAfrihost(): Promise<PlatformData> {
  try {
    const res = await fetch('https://www.afrihost.com', {
      signal: AbortSignal.timeout(8000),
    });
    // 403 can mean a WAF is blocking but site is live — still "up"
    const ok = res.ok || res.status === 403 || res.status === 301 || res.status === 302;

    return {
      ...META,
      status: ok ? 'ok' : 'warning',
      statusMessage: ok ? 'Online' : `HTTP ${res.status}`,
      metrics: [
        { label: 'Status', value: ok ? 'Online' : `HTTP ${res.status}` },
        { label: 'Portal', value: 'my.afrihost.com' },
        { label: 'Note', value: 'No API - ping only' },
      ],
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, 'Unreachable');
  }
}
