import {
  ExternalLink,
  Triangle,
  Globe,
  Bot,
  Flame,
  Cloud,
  Leaf,
  Mail,
  Server,
  Database,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PlatformData, PlatformProject } from '@/lib/platforms/types';

const ICONS: Record<string, LucideIcon> = {
  vercel: Triangle,
  netlify: Globe,
  anthropic: Bot,
  firebase: Flame,
  aws: Cloud,
  agromonitoring: Leaf,
  emailjs: Mail,
  afrihost: Server,
  supabase: Database,
};

const PLATFORM_STATUS = {
  ok: { label: 'Online', dot: 'bg-emerald-500', ping: 'bg-emerald-400', pulse: true, text: 'text-emerald-400' },
  error: { label: 'Error', dot: 'bg-red-500', ping: '', pulse: false, text: 'text-red-400' },
  warning: { label: 'Warning', dot: 'bg-amber-500', ping: '', pulse: false, text: 'text-amber-400' },
  unconfigured: { label: 'Setup required', dot: 'bg-zinc-600', ping: '', pulse: false, text: 'text-zinc-500' },
};

const PROJECT_DOT: Record<string, string> = {
  ok: 'bg-emerald-500',
  error: 'bg-red-500',
  warning: 'bg-amber-400',
  inactive: 'bg-zinc-600',
};

const PREVIEW_LIMIT = 4;

interface Props {
  platform: PlatformData;
  onClick: (platform: PlatformData) => void;
}

export function PlatformCard({ platform, onClick }: Props) {
  const st = PLATFORM_STATUS[platform.status];
  const Icon = ICONS[platform.id] ?? HelpCircle;
  const isUnconfigured = platform.status === 'unconfigured';
  const envVar = isUnconfigured
    ? platform.statusMessage.replace('Set ', '').replace(' to connect', '')
    : null;

  const projects = platform.projects ?? [];
  const preview = projects.slice(0, PREVIEW_LIMIT);
  const overflow = projects.length - PREVIEW_LIMIT;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onClick(platform)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick(platform)}
      className="relative flex flex-col rounded-2xl border border-white/[0.07] bg-card overflow-hidden cursor-pointer transition-all duration-150 hover:border-white/[0.15] hover:shadow-2xl hover:shadow-black/50 hover:-translate-y-[2px] active:translate-y-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
    >
      {/* Colour bar */}
      <div className="h-[3px] w-full flex-shrink-0" style={{ background: platform.color }} />

      {/* Header */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border"
          style={{ background: `${platform.color}18`, borderColor: `${platform.color}35` }}
        >
          <Icon className="w-6 h-6" style={{ color: platform.color }} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-zinc-100 leading-tight truncate">
            {platform.name}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center flex-shrink-0">
              {st.pulse && (
                <span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${st.ping}`} />
              )}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${st.dot}`} />
            </span>
            <span className={`text-xs font-medium ${st.text}`}>{st.label}</span>
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-zinc-700 flex-shrink-0 group-hover:text-zinc-400 transition-colors" />
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-white/[0.05]" />

      {/* Body */}
      <div className="px-5 py-4 flex-1">
        {preview.length > 0 ? (
          <div className="space-y-[1px]">
            {/* Label row */}
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
                {platform.projectsLabel ?? 'Items'}
              </span>
              <span className="text-[10px] text-zinc-700 tabular-nums">
                {projects.length} total
              </span>
            </div>

            {/* Project rows */}
            {preview.map((proj) => (
              <ProjectRow key={proj.name} project={proj} />
            ))}

            {overflow > 0 && (
              <p className="text-[11px] text-zinc-600 pt-1.5 pl-4">
                +{overflow} more — click to see all
              </p>
            )}
          </div>
        ) : isUnconfigured ? (
          <div className="space-y-2">
            <p className="text-xs text-zinc-600">Click to view the setup guide.</p>
            {envVar && (
              <code className="block text-[11px] font-mono bg-white/[0.04] border border-white/[0.05] text-zinc-500 px-2.5 py-1.5 rounded-lg break-all">
                {envVar}
              </code>
            )}
          </div>
        ) : platform.metrics.length > 0 ? (
          <dl className="space-y-2.5">
            {platform.metrics.map((m) => (
              <div key={m.label} className="flex items-baseline justify-between gap-3">
                <dt className="text-xs text-zinc-500 truncate flex-shrink-0">{m.label}</dt>
                <dd className="text-xs font-mono font-semibold text-zinc-200 truncate text-right">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-xs text-zinc-500">{platform.statusMessage}</p>
        )}
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-white/[0.05]" />

      {/* Footer */}
      <div className="px-5 py-3 flex items-center justify-between">
        <a
          href={platform.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-300 transition-colors group/link"
        >
          Open console
          <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-[1px] group-hover/link:-translate-y-[1px] transition-transform" />
        </a>
        <span className="text-[11px] text-zinc-700 font-mono tabular-nums">
          {formatTime(platform.lastChecked)}
        </span>
      </div>
    </article>
  );
}

function ProjectRow({ project }: { project: PlatformProject }) {
  const dotClass = PROJECT_DOT[project.status ?? 'inactive'];

  return (
    <div className="flex items-center gap-2.5 py-1 rounded-lg px-1 hover:bg-white/[0.03] transition-colors">
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotClass}`} />
      <span className="text-xs text-zinc-300 truncate flex-1 min-w-0">{project.name}</span>
      {project.meta && (
        <span className="text-[10px] text-zinc-600 truncate flex-shrink-0 max-w-[35%]">
          {project.meta}
        </span>
      )}
    </div>
  );
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
