# Platforms Dashboard

An at-a-glance infrastructure monitor for the services behind your applications. Platforms Dashboard checks connected providers from one place, surfaces project and service health, and gives you quick links and setup guidance when something needs attention.

## Why it exists

Modern applications often depend on several cloud platforms at once. A deployment provider can be online while a database, authentication service, email provider, or hosting account is unavailable or misconfigured. This dashboard makes those dependencies visible in one operational view, so problems are easier to spot before they become confusing user-facing failures.

## What it monitors

The dashboard currently supports:

- Vercel projects and recent deployment health
- Netlify sites and published deploys
- Anthropic model availability
- Firebase and Google Cloud projects
- AWS account connectivity and common services
- Agro Monitoring fields
- EmailJS and Afrihost service reachability
- Supabase projects and project health

Each card reports one of these states:

- **Online**: the latest provider check succeeded.
- **Warning**: the provider responded, but access or project health needs attention.
- **Error**: the provider check failed and dependent features may be affected.
- **Setup required**: credentials have not been configured for that provider.

Click a card to view its metrics, projects, quick links, and setup guide.

## Getting started

### Requirements

- Node.js 20+
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Copy the provider credentials you need into `.env.local`. Providers without credentials remain visible as **Setup required**.

```env
VERCEL_API_TOKEN=...
NETLIFY_ACCESS_TOKEN=...
ANTHROPIC_API_KEY=...
FIREBASE_SERVICE_ACCOUNT_JSON=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AGROMONITORING_API_KEY=...
SUPABASE_ACCESS_TOKEN=...
```

EmailJS and Afrihost use reachability checks and do not require API credentials.

## Commands

```bash
npm run dev      # Start the development server
npm run lint     # Run ESLint
npx tsc --noEmit # Run TypeScript validation
npm run build    # Create a production build
```

## Deployment

The application is a Next.js App Router project and can be deployed directly to Vercel. Configure the required environment variables in the Vercel project settings before deploying so server-side provider checks can authenticate in production.
