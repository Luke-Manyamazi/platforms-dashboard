# Platforms Dashboard

A full-stack operational dashboard for monitoring the health and connectivity of the cloud services that support your applications.

## Overview

Platforms Dashboard brings multiple infrastructure and SaaS providers into one view. It helps identify healthy, degraded, unavailable, or unconfigured dependencies before they become confusing application failures.

## Supported platforms

The dashboard currently checks services including:

- Vercel
- Netlify
- Anthropic
- Firebase / Google Cloud
- AWS
- Agro Monitoring
- EmailJS
- Afrihost
- Supabase

Each provider is represented with a simple operational state: **Online**, **Warning**, **Error**, or **Setup required**.

## Key engineering ideas

- Multi-provider API integration behind one dashboard
- Provider-specific health checks and status modelling
- Server-side handling of provider credentials
- Clear operational feedback for configured and unconfigured services
- Project and service drill-down views with quick links
- Responsive dashboard UI for day-to-day infrastructure monitoring

## Architecture

The application uses a Next.js App Router frontend with React and TypeScript. Provider integrations are kept behind server-side checks so credentials are not exposed to browser code. The dashboard normalizes different provider responses into a common operational status model for the UI.

```text
Provider APIs
     |
     v
Server-side provider checks
     |
     v
Normalized service status
     |
     v
Next.js / React dashboard
```

## Getting started

### Requirements

- Node.js 20+
- npm

### Install

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Configuration

Provider credentials are supplied through local environment configuration. Only configure the integrations you intend to use; providers without configuration are shown as **Setup required**.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deployment

The dashboard is deployed on Netlify, which builds automatically on every push to `master`.

- **Access control:** `netlify/edge-functions/basic-auth.ts` puts HTTP Basic Auth in front of every route, including pre-rendered pages and `/api`. Set `DASHBOARD_USER` and `DASHBOARD_PASSWORD` in the Netlify environment. If no password is set, the site refuses all requests.
- **Provider credentials:** set them as Netlify environment variables, not in the repo. Netlify's function runtime reserves `AWS_*` names, so the AWS check also reads `PD_AWS_ACCESS_KEY_ID`, `PD_AWS_SECRET_ACCESS_KEY` and `PD_AWS_REGION`.

## Portfolio notes

This project demonstrates practical full-stack engineering around API integration, cloud-service observability, secure configuration, dashboard UX, and normalization of heterogeneous external service responses into a consistent product experience.
