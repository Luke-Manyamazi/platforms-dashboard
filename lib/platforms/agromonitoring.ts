import type { PlatformData } from './types';
import { unconfigured, failed } from './types';

const META = {
  id: 'agromonitoring',
  name: 'Agro Monitoring',
  url: 'https://home.agromonitoring.com',
  color: '#16A34A',
};

export async function fetchAgroMonitoring(): Promise<PlatformData> {
  const apiKey = process.env.AGROMONITORING_API_KEY;
  if (!apiKey) return unconfigured(META.id, META.name, META.url, META.color, 'AGROMONITORING_API_KEY');

  try {
    const res = await fetch(
      `https://api.agromonitoring.com/agro/1.0/polygons?appid=${apiKey}`,
      { signal: AbortSignal.timeout(10000) }
    );
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const data = await res.json();
    const polygons: any[] = Array.isArray(data) ? data : [];

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Fields / Polygons', value: polygons.length },
      ],
      projects: polygons.map((p) => ({
        name: p.name ?? `Field ${p.id}`,
        url: `https://home.agromonitoring.com/polygons/${p.id}`,
        status: 'ok' as const,
        meta: p.id ? `ID: ${p.id}` : undefined,
      })),
      projectsLabel: 'Fields',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
