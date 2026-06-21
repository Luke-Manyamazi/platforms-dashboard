import type { PlatformData } from './types';
import { unconfigured, failed } from './types';

const META = { id: 'anthropic', name: 'Claude Console', url: 'https://console.anthropic.com', color: '#D97706' };

export async function fetchAnthropic(): Promise<PlatformData> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return unconfigured(META.id, META.name, META.url, META.color, 'ANTHROPIC_API_KEY');

  try {
    const res = await fetch('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const data = await res.json();
    const models: any[] = data.data ?? [];

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Models available', value: models.length },
      ],
      projects: models.map((m) => ({
        name: m.id,
        url: 'https://console.anthropic.com/workbench',
        status: 'ok' as const,
        meta: m.display_name ?? '',
      })),
      projectsLabel: 'Models',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
