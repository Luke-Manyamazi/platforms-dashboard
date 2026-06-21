import type { PlatformData } from './types';
import { failed } from './types';

const META = { id: 'emailjs', name: 'EmailJS', url: 'https://dashboard.emailjs.com', color: '#3B82F6' };

export async function fetchEmailJS(): Promise<PlatformData> {
  try {
    // EmailJS has no monitoring API — we check reachability of their service
    const res = await fetch('https://api.emailjs.com', {
      signal: AbortSignal.timeout(6000),
    });
    // Any HTTP response means the service is up
    const reachable = res.status > 0;

    return {
      ...META,
      status: reachable ? 'ok' : 'error',
      statusMessage: reachable ? 'Reachable' : 'Unreachable',
      metrics: [
        { label: 'API', value: 'Reachable' },
        { label: 'Note', value: 'No monitoring API' },
      ],
      lastChecked: new Date().toISOString(),
    };
  } catch {
    return failed(META.id, META.name, META.url, META.color, 'Unreachable');
  }
}
