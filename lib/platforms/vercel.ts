import type { PlatformData } from './types';
import { unconfigured, failed, deployState } from './types';

const META = { id: 'vercel', name: 'Vercel', url: 'https://vercel.com/dashboard', color: '#000000' };

export async function fetchVercel(): Promise<PlatformData> {
  const token = process.env.VERCEL_API_TOKEN;
  if (!token) return unconfigured(META.id, META.name, META.url, META.color, 'VERCEL_API_TOKEN');

  try {
    const h = { Authorization: `Bearer ${token}` };
    const [pr, dr] = await Promise.all([
      fetch('https://api.vercel.com/v9/projects?limit=100', { headers: h }),
      fetch('https://api.vercel.com/v6/deployments?limit=5', { headers: h }),
    ]);
    if (!pr.ok) throw new Error(`${pr.status} ${pr.statusText}`);

    const pd = await pr.json();
    const dd = dr.ok ? await dr.json() : { deployments: [] };
    const projects: any[] = pd.projects ?? [];
    const last = dd.deployments?.[0];
    const liveCount = projects.filter(
      (p) => p.latestDeployments?.[0]?.readyState === 'READY'
    ).length;

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Projects', value: projects.length },
        { label: 'Live', value: liveCount },
      ],
      projects: projects.map((p) => {
        const deploy = p.latestDeployments?.[0];
        return {
          name: p.name,
          url: deploy?.url ? `https://${deploy.url}` : `https://vercel.com/dashboard`,
          status: deployState(deploy?.readyState),
          meta: deploy?.readyState ?? 'no deploy',
        };
      }),
      projectsLabel: 'Projects',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
