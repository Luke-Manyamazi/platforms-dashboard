'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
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
  ExternalLink,
  Copy,
  CheckCheck,
  RefreshCw,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { PlatformData } from '@/lib/platforms';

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

const DEEP_LINKS: Record<string, { label: string; url: string }[]> = {
  vercel: [
    { label: 'Projects', url: 'https://vercel.com/dashboard' },
    { label: 'Deployments', url: 'https://vercel.com/dashboard?view=deployments' },
    { label: 'Domains', url: 'https://vercel.com/dashboard?view=domains' },
    { label: 'API Tokens', url: 'https://vercel.com/account/tokens' },
    { label: 'Usage & Billing', url: 'https://vercel.com/dashboard/usage' },
  ],
  netlify: [
    { label: 'Sites', url: 'https://app.netlify.com' },
    { label: 'Deploys', url: 'https://app.netlify.com/projects' },
    { label: 'Forms', url: 'https://app.netlify.com/account/forms' },
    { label: 'Billing', url: 'https://app.netlify.com/account/billing' },
  ],
  anthropic: [
    { label: 'Console', url: 'https://console.anthropic.com' },
    { label: 'API Keys', url: 'https://console.anthropic.com/settings/keys' },
    { label: 'Usage', url: 'https://console.anthropic.com/settings/usage' },
    { label: 'Workbench', url: 'https://console.anthropic.com/workbench' },
    { label: 'Billing', url: 'https://console.anthropic.com/settings/billing' },
  ],
  firebase: [
    { label: 'Firebase Console', url: 'https://console.firebase.google.com' },
    { label: 'GCP Console', url: 'https://console.cloud.google.com' },
    { label: 'IAM & Admin', url: 'https://console.cloud.google.com/iam-admin' },
    { label: 'Billing', url: 'https://console.cloud.google.com/billing' },
    { label: 'APIs', url: 'https://console.cloud.google.com/apis/dashboard' },
  ],
  aws: [
    { label: 'AWS Console', url: 'https://console.aws.amazon.com' },
    { label: 'IAM', url: 'https://console.aws.amazon.com/iam' },
    { label: 'Billing', url: 'https://console.aws.amazon.com/billing' },
    { label: 'CloudWatch', url: 'https://console.aws.amazon.com/cloudwatch' },
    { label: 'S3', url: 'https://s3.console.aws.amazon.com' },
  ],
  agromonitoring: [
    { label: 'Dashboard', url: 'https://home.agromonitoring.com' },
    { label: 'Polygons', url: 'https://home.agromonitoring.com/polygons' },
    { label: 'API Keys', url: 'https://home.agromonitoring.com/users/api-keys' },
    { label: 'NDVI Data', url: 'https://home.agromonitoring.com/ndvi' },
  ],
  emailjs: [
    { label: 'Dashboard', url: 'https://dashboard.emailjs.com' },
    { label: 'Email Services', url: 'https://dashboard.emailjs.com/admin/services' },
    { label: 'Templates', url: 'https://dashboard.emailjs.com/admin/templates' },
    { label: 'Email History', url: 'https://dashboard.emailjs.com/admin/history' },
    { label: 'Account', url: 'https://dashboard.emailjs.com/admin/account' },
  ],
  afrihost: [
    { label: 'Client Portal', url: 'https://my.afrihost.com' },
    { label: 'Domains', url: 'https://my.afrihost.com/domain' },
    { label: 'Hosting', url: 'https://my.afrihost.com/hosting' },
    { label: 'Support', url: 'https://my.afrihost.com/support' },
    { label: 'Billing', url: 'https://my.afrihost.com/billing' },
  ],
  supabase: [
    { label: 'Projects', url: 'https://supabase.com/dashboard/projects' },
    { label: 'Organizations', url: 'https://supabase.com/dashboard/organizations' },
    { label: 'Billing', url: 'https://supabase.com/dashboard/org' },
    { label: 'API Docs', url: 'https://supabase.com/docs' },
  ],
};

const SETUP_GUIDES: Record<string, { step: string; detail: string }[]> = {
  vercel: [
    { step: 'Go to vercel.com/account/tokens', detail: 'Sign in to your Vercel account first.' },
    { step: 'Click "Create Token"', detail: 'Give it a name like "Dashboard".' },
    { step: 'Copy the token and add to .env.local', detail: 'VERCEL_API_TOKEN=your_token_here' },
  ],
  netlify: [
    { step: 'Go to app.netlify.com/user/applications', detail: 'Navigate to Personal Access Tokens.' },
    { step: 'Click "New access token"', detail: 'Give it a descriptive name.' },
    { step: 'Copy and add to .env.local', detail: 'NETLIFY_ACCESS_TOKEN=your_token_here' },
  ],
  anthropic: [
    { step: 'Go to console.anthropic.com/settings/keys', detail: 'Sign in to Anthropic Console.' },
    { step: 'Click "Create Key"', detail: 'Name it something like "Dashboard".' },
    { step: 'Copy and add to .env.local', detail: 'ANTHROPIC_API_KEY=sk-ant-...' },
  ],
  firebase: [
    { step: 'Go to GCP IAM → Service Accounts', detail: 'console.cloud.google.com/iam-admin/serviceaccounts' },
    { step: 'Create a service account with "Viewer" role', detail: 'This gives read-only access.' },
    { step: 'Create a key (JSON format) and download it', detail: 'Keep this file secure.' },
    { step: 'Minify the JSON and add to .env.local', detail: 'Run: jq -c . service-account.json' },
  ],
  aws: [
    { step: 'Go to IAM → Users and create a new user', detail: 'console.aws.amazon.com/iam/home#/users' },
    { step: 'Attach "ReadOnlyAccess" policy', detail: 'This is a managed AWS policy.' },
    { step: 'Go to Security Credentials → Create access key', detail: 'Choose CLI as the use case.' },
    { step: 'Copy Key ID and Secret to .env.local', detail: 'AWS_ACCESS_KEY_ID=... and AWS_SECRET_ACCESS_KEY=...' },
  ],
  agromonitoring: [
    { step: 'Go to home.agromonitoring.com/users/api-keys', detail: 'Log in first.' },
    { step: 'Copy your API key', detail: 'Or generate a new one.' },
    { step: 'Add to .env.local', detail: 'AGROMONITORING_API_KEY=your_key_here' },
  ],
  emailjs: [
    { step: 'No setup needed', detail: 'EmailJS is monitored via a connectivity ping only.' },
  ],
  afrihost: [
    { step: 'No setup needed', detail: 'Afrihost is monitored via a connectivity ping only.' },
  ],
  supabase: [
    { step: 'Go to supabase.com/dashboard/account/tokens', detail: 'Sign in to your Supabase account first.' },
    { step: 'Create a personal access token', detail: 'Give it a name like "Dashboard".' },
    { step: 'Copy and add to .env.local', detail: 'SUPABASE_ACCESS_TOKEN=sbp_...' },
  ],
};

const STATUS_COLORS: Record<string, string> = {
  ok: 'text-emerald-400',
  error: 'text-red-400',
  warning: 'text-amber-400',
  unconfigured: 'text-zinc-500',
};

const STATUS_LABELS: Record<string, string> = {
  ok: 'Online',
  error: 'Error',
  warning: 'Warning',
  unconfigured: 'Not Configured',
};

interface Props {
  platform: PlatformData | null;
  onClose: () => void;
  onRefresh: (id: string) => Promise<void>;
}

export function PlatformDetail({ platform, onClose, onRefresh }: Props) {
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  if (!platform) return null;

  const Icon = ICONS[platform.id] ?? HelpCircle;
  const links = DEEP_LINKS[platform.id] ?? [];
  const guide = SETUP_GUIDES[platform.id] ?? [];
  const isUnconfigured = platform.status === 'unconfigured';
  const envVar = isUnconfigured
    ? platform.statusMessage.replace('Set ', '').replace(' to connect', '')
    : null;

  async function copyEnvVar() {
    if (!envVar) return;
    await navigator.clipboard.writeText(`${envVar}=`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleRefresh() {
    if (!platform) return;
    setRefreshing(true);
    await onRefresh(platform.id);
    setRefreshing(false);
  }

  return (
    <Dialog open={!!platform} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-[#111111] border border-white/[0.08] text-zinc-100 max-w-lg p-0 overflow-hidden gap-0">
        {/* Modal header with platform colour */}
        <div className="h-[3px]" style={{ background: platform.color }} />

        <DialogHeader className="px-6 pt-5 pb-4 border-b border-white/[0.06]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border"
                style={{ background: `${platform.color}18`, borderColor: `${platform.color}30` }}
              >
                <Icon className="w-5 h-5" style={{ color: platform.color }} />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold text-zinc-100 leading-tight">
                  {platform.name}
                </DialogTitle>
                <span className={`text-xs font-medium mt-0.5 block ${STATUS_COLORS[platform.status]}`}>
                  {STATUS_LABELS[platform.status]}
                  {platform.status === 'error' && ` — ${platform.statusMessage}`}
                </span>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-300 transition-colors mt-1 flex-shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </DialogHeader>

        <div className="px-6 py-4 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Metrics */}
          {platform.metrics.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2.5">
                Current Data
              </h3>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] divide-y divide-white/[0.04]">
                {platform.metrics.map((m) => (
                  <div key={m.label} className="flex items-center justify-between px-4 py-2.5 gap-4">
                    <span className="text-xs text-zinc-500">{m.label}</span>
                    <span className="text-xs font-mono font-medium text-zinc-200 text-right">{m.value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Full project / item list */}
          {platform.projects && platform.projects.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2.5">
                {platform.projectsLabel ?? 'Items'} ({platform.projects.length})
              </h3>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] divide-y divide-white/[0.04] max-h-64 overflow-y-auto">
                {platform.projects.map((proj) => (
                  <div key={proj.name} className="flex items-center gap-3 px-4 py-2.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        proj.status === 'ok' ? 'bg-emerald-500' :
                        proj.status === 'error' ? 'bg-red-500' :
                        proj.status === 'warning' ? 'bg-amber-400' :
                        'bg-zinc-600'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-zinc-200 truncate">{proj.name}</p>
                      {proj.meta && (
                        <p className="text-[10px] text-zinc-600 truncate mt-0.5">{proj.meta}</p>
                      )}
                    </div>
                    {proj.url && (
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-shrink-0 text-zinc-700 hover:text-zinc-300 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Setup guide for unconfigured */}
          {isUnconfigured && guide.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2.5">
                Setup Guide
              </h3>
              <ol className="space-y-2.5">
                {guide.map((g, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[10px] font-bold text-zinc-500 flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-xs text-zinc-300 font-medium">{g.step}</p>
                      <p className="text-[11px] text-zinc-600 mt-0.5">{g.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {envVar && (
                <div className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-between px-3 py-2 gap-3">
                  <code className="text-[11px] font-mono text-zinc-400 truncate">{envVar}=</code>
                  <button
                    onClick={copyEnvVar}
                    className="flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-300 transition-colors flex-shrink-0"
                  >
                    {copied ? <CheckCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Quick links */}
          {links.length > 0 && (
            <section>
              <h3 className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2.5">
                Quick Links
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] hover:border-white/[0.10] transition-all group"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-2.5 h-2.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Last checked */}
          <p className="text-[10px] text-zinc-700 font-mono text-right pb-1" suppressHydrationWarning>
            Last checked: {new Date(platform.lastChecked).toLocaleString()}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
