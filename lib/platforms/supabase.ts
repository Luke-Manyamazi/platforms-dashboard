import type { PlatformData } from './types';
import { unconfigured, failed } from './types';

const META = {
  id: 'supabase',
  name: 'Supabase',
  url: 'https://supabase.com/dashboard/projects',
  color: '#3ECF8E',
};

export async function fetchSupabase(): Promise<PlatformData> {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!token) return unconfigured(META.id, META.name, META.url, META.color, 'SUPABASE_ACCESS_TOKEN');

  try {
    const res = await fetch('https://api.supabase.com/v1/projects', {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const projects: Array<Record<string, unknown>> = await res.json();

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Projects', value: projects.length },
        { label: 'Active', value: projects.filter((project) => project.status === 'ACTIVE_HEALTHY').length },
      ],
      projects: projects.map((project) => ({
        name: String(project.name ?? project.ref ?? 'Unnamed project'),
        url: `https://supabase.com/dashboard/project/${project.ref ?? ''}`,
        status: project.status === 'ACTIVE_HEALTHY' ? 'ok' : 'warning',
        meta: String(project.region ?? project.status ?? ''),
      })),
      projectsLabel: 'Projects',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}