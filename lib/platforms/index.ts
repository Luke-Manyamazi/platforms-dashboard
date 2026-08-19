import { fetchVercel } from './vercel';
import { fetchNetlify } from './netlify';
import { fetchAnthropic } from './anthropic';
import { fetchFirebase } from './firebase';
import { fetchAWS } from './aws';
import { fetchAgroMonitoring } from './agromonitoring';
import { fetchEmailJS } from './emailjs';
import { fetchAfrihost } from './afrihost';
import { fetchSupabase } from './supabase';
import type { PlatformData } from './types';

export type { PlatformData };

export async function fetchAllPlatforms(): Promise<PlatformData[]> {
  const results = await Promise.allSettled([
    fetchVercel(),
    fetchNetlify(),
    fetchAnthropic(),
    fetchFirebase(),
    fetchAWS(),
    fetchAgroMonitoring(),
    fetchEmailJS(),
    fetchAfrihost(),
    fetchSupabase(),
  ]);

  return results.map((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    return {
      id: `platform-${i}`,
      name: `Platform ${i + 1}`,
      status: 'error' as const,
      statusMessage: String(r.reason?.message ?? 'Unknown error'),
      metrics: [],
      url: '#',
      color: '#6b7280',
      lastChecked: new Date().toISOString(),
    };
  });
}
