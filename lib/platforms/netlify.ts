import type { PlatformData } from './types';
import { unconfigured, failed } from './types';

const META = { id: 'netlify', name: 'Netlify', url: 'https://app.netlify.com', color: '#00AD9F' };

export async function fetchNetlify(): Promise<PlatformData> {
  const token = process.env.NETLIFY_ACCESS_TOKEN;
  if (!token) return unconfigured(META.id, META.name, META.url, META.color, 'NETLIFY_ACCESS_TOKEN');

  try {
    const res = await fetch('https://api.netlify.com/api/v1/sites?per_page=100', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const sites: any[] = await res.json();
    const published = sites.filter((s) => s.published_deploy?.state === 'ready').length;

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Sites', value: sites.length },
        { label: 'Published', value: published },
      ],
      projects: sites
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .map((s) => ({
          name: s.name,
          url: s.ssl_url ?? s.url ?? `https://app.netlify.com/sites/${s.name}`,
          status: s.published_deploy?.state === 'ready' ? 'ok' : 'inactive',
          meta: s.custom_domain ?? s.default_domain ?? '',
        })),
      projectsLabel: 'Sites',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
