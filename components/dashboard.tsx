'use client';

import { useState, useCallback } from 'react';
import { RefreshCw, Activity, CheckCircle2, XCircle, Settings2 } from 'lucide-react';
import { PlatformCard } from './platform-card';
import { PlatformDetail } from './platform-detail';
import type { PlatformData } from '@/lib/platforms';

interface DashboardProps {
  initialData: PlatformData[];
  serverTime: string;
}

export function Dashboard({ initialData, serverTime }: DashboardProps) {
  const [platforms, setPlatforms] = useState<PlatformData[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(serverTime);
  const [selected, setSelected] = useState<PlatformData | null>(null);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/platforms');
      const data: PlatformData[] = await res.json();
      setPlatforms(data);
      setLastUpdated(new Date().toISOString());
      // Keep modal open but update its data
      if (selected) {
        const updated = data.find((p) => p.id === selected.id);
        if (updated) setSelected(updated);
      }
    } catch {
      // keep existing data
    } finally {
      setLoading(false);
    }
  }, [selected]);

  const refreshOne = useCallback(async (id: string) => {
    try {
      const res = await fetch('/api/platforms');
      const data: PlatformData[] = await res.json();
      setPlatforms(data);
      setLastUpdated(new Date().toISOString());
      const updated = data.find((p) => p.id === id);
      if (updated) setSelected(updated);
    } catch {
      // noop
    }
  }, []);

  const online = platforms.filter((p) => p.status === 'ok').length;
  const errors = platforms.filter((p) => p.status === 'error').length;
  const unconfigured = platforms.filter((p) => p.status === 'unconfigured').length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Sticky top nav ── */}
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 py-3">
          {/* Left */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.07] flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-zinc-400" />
            </div>
            <span className="text-sm font-semibold text-zinc-100 tracking-tight">Platforms</span>

            {/* Stats — hidden on mobile */}
            <div className="hidden sm:flex items-center gap-4 ml-3 pl-3 border-l border-white/[0.07]">
              <StatPill icon={<CheckCircle2 className="w-3 h-3 text-emerald-500" />} value={online} label="online" />
              {errors > 0 && (
                <StatPill icon={<XCircle className="w-3 h-3 text-red-500" />} value={errors} label={errors === 1 ? 'error' : 'errors'} />
              )}
              <StatPill icon={<Settings2 className="w-3 h-3 text-zinc-600" />} value={unconfigured} label="not configured" />
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-[11px] text-zinc-600 tabular-nums">
              {formatRelativeTime(lastUpdated)}
            </span>
            <button
              onClick={refreshAll}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] hover:border-white/[0.14] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing…' : 'Refresh all'}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
            Infrastructure Overview
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500">
            Click any card to see details, quick links, and setup guides.
          </p>
          <div className="mt-5 max-w-4xl border-l-2 border-emerald-500/40 pl-4 sm:pl-5">
            <p className="text-sm leading-6 text-zinc-400">
              This dashboard gives you one place to monitor the services your applications depend on, so you can spot interruptions early and understand which systems may affect deployments, data, authentication, communication, or hosting.{' '}
              <span className="text-zinc-300">Online</span> means the latest check succeeded and the service responded normally.{' '}
              <span className="text-amber-300">Warning</span> means the service responded, but something needs attention, such as limited access or a degraded project.{' '}
              <span className="text-red-300">Error</span> means the check failed, which may affect the workloads or features using that platform.{' '}
              <span className="text-zinc-300">Setup required</span> means the dashboard cannot check the service until its API credentials are added.
            </p>
          </div>
        </div>

        {/* Mobile summary */}
        <div className="sm:hidden grid grid-cols-3 gap-3 mb-8">
          <SummaryCard value={online} label="Online" color="text-emerald-400" />
          <SummaryCard value={errors} label="Errors" color="text-red-400" />
          <SummaryCard value={unconfigured} label="Setup" color="text-zinc-500" />
        </div>

        {/* Platform grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {platforms.map((p) => (
            <PlatformCard key={p.id} platform={p} onClick={setSelected} />
          ))}
        </div>

        {/* Setup hint */}
        {unconfigured > 0 && (
          <div className="mt-10 flex items-center justify-center">
            <div className="flex items-center gap-2 text-xs text-zinc-600 border border-dashed border-white/[0.06] rounded-lg px-4 py-3">
              <Settings2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span>
                {unconfigured} platform{unconfigured > 1 ? 's' : ''} need API keys — click a card for its setup guide, or add keys to{' '}
                <code className="font-mono text-zinc-400 bg-white/[0.04] px-1.5 py-0.5 rounded">.env.local</code>
                {' '}and refresh.
              </span>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[0.04] mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <span className="text-[11px] text-zinc-700">{platforms.length} platforms monitored</span>
          <span className="text-[11px] text-zinc-700 font-mono tabular-nums" suppressHydrationWarning>
            {new Date(lastUpdated).toLocaleString()}
          </span>
        </div>
      </footer>

      {/* ── Detail modal ── */}
      <PlatformDetail
        platform={selected}
        onClose={() => setSelected(null)}
        onRefresh={refreshOne}
      />
    </div>
  );
}

function StatPill({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
      {icon}
      <span className="font-semibold text-zinc-300 tabular-nums">{value}</span>
      <span>{label}</span>
    </span>
  );
}

function SummaryCard({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-card px-3 py-2.5 text-center">
      <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-[10px] text-zinc-600 mt-0.5">{label}</p>
    </div>
  );
}

function formatRelativeTime(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 10) return 'Just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}
