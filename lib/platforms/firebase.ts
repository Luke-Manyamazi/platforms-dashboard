import type { PlatformData, PlatformProject } from './types';
import { unconfigured, failed } from './types';
import { createSign } from 'crypto';

const META = { id: 'firebase', name: 'Firebase / GCP', url: 'https://console.firebase.google.com', color: '#F59E0B' };

function base64url(data: string): string {
  return Buffer.from(data).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function makeJWT(sa: { client_email: string; private_key: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const sign = createSign('RSA-SHA256');
  sign.update(signingInput);
  const sig = sign
    .sign(sa.private_key)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  return `${signingInput}.${sig}`;
}

export async function fetchFirebase(): Promise<PlatformData> {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!json) return unconfigured(META.id, META.name, META.url, META.color, 'FIREBASE_SERVICE_ACCOUNT_JSON');

  try {
    const sa = JSON.parse(json);
    const jwt = makeJWT(sa);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
    });
    if (!tokenRes.ok) throw new Error(`GCP auth failed: ${tokenRes.status}`);
    const { access_token } = await tokenRes.json();
    const h = { Authorization: `Bearer ${access_token}` };

    // ── Step 1: try listing ALL accessible Firebase projects ──
    const listRes = await fetch(
      'https://firebase.googleapis.com/v1beta1/projects?pageSize=50',
      { headers: h }
    );
    if (listRes.ok) {
      const { results = [] } = await listRes.json();
      const projects: PlatformProject[] = results.map((p: Record<string, string>) => ({
        name: p.displayName ?? p.projectId,
        url: `https://console.firebase.google.com/project/${p.projectId}`,
        status: 'ok' as const,
        meta: p.projectId,
      }));
      return {
        ...META,
        status: 'ok',
        statusMessage: `Connected — ${results.length} project${results.length !== 1 ? 's' : ''}`,
        metrics: [
          { label: 'Projects', value: String(results.length) },
          { label: 'Service Account', value: (sa.client_email as string).split('@')[0] },
        ],
        projects,
        projectsLabel: 'Projects',
        lastChecked: new Date().toISOString(),
      };
    }

    // ── Step 2: fall back to per-project IDs from env ──
    // FIREBASE_PROJECT_IDS=id1,id2,id3  (comma-separated)
    const rawIds = process.env.FIREBASE_PROJECT_IDS ?? sa.project_id ?? '';
    const projectIds: string[] = rawIds.split(',').map((s: string) => s.trim()).filter(Boolean);

    const rows: PlatformProject[] = await Promise.all(
      projectIds.map(async (pid: string) => {
        const r = await fetch(
          `https://firebase.googleapis.com/v1beta1/projects/${pid}`,
          { headers: h }
        );
        if (r.ok) {
          const p = await r.json();
          return {
            name: (p.displayName as string) ?? pid,
            url: `https://console.firebase.google.com/project/${pid}`,
            status: 'ok' as const,
            meta: pid,
          } satisfies PlatformProject;
        }
        return {
          name: pid,
          url: `https://console.cloud.google.com/iam-admin/iam?project=${pid}`,
          status: 'warning' as const,
          meta: 'No access — click to assign Viewer role',
        } satisfies PlatformProject;
      })
    );

    // Sort accessible projects first
    rows.sort((a, b) => (a.status === 'ok' ? -1 : b.status === 'ok' ? 1 : 0));

    const accessible = rows.filter((r) => r.status === 'ok').length;

    return {
      ...META,
      status: 'warning',
      statusMessage:
        accessible > 0
          ? `${accessible} of ${rows.length} projects accessible`
          : 'Auth OK — assign Viewer role in each project IAM',
      metrics: [
        { label: 'Service Account', value: (sa.client_email as string).split('@')[0] },
        { label: 'Auth', value: 'Token obtained' },
        { label: 'Accessible', value: `${accessible} / ${rows.length}` },
      ],
      projects: rows,
      projectsLabel: 'Projects',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
