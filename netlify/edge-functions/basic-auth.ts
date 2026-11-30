// Netlify Edge Function: HTTP Basic Auth in front of the entire site
// (pages, pre-rendered HTML, static assets and /api).
// Configure DASHBOARD_USER and DASHBOARD_PASSWORD in Netlify environment variables.
// Fails closed: if no password is configured, nobody gets in.
import type { Config, Context } from '@netlify/edge-functions';

declare const Netlify: { env: { get(name: string): string | undefined } };

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function unauthorized(message = 'Authentication required') {
  return new Response(message, {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Platforms Dashboard", charset="UTF-8"',
      'Cache-Control': 'no-store',
    },
  });
}

export default async (request: Request, context: Context) => {
  const user = Netlify.env.get('DASHBOARD_USER') ?? 'admin';
  const password = Netlify.env.get('DASHBOARD_PASSWORD');
  if (!password) return new Response('Dashboard password not configured', { status: 503 });

  const header = request.headers.get('authorization');
  if (!header?.startsWith('Basic ')) return unauthorized();

  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return unauthorized();
  }
  const sep = decoded.indexOf(':');
  if (sep === -1) return unauthorized();

  if (!safeEqual(decoded.slice(0, sep), user) || !safeEqual(decoded.slice(sep + 1), password)) {
    return unauthorized('Invalid credentials');
  }
  return context.next();
};

export const config: Config = { path: '/*' };
