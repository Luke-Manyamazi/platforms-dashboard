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

The project is designed for deployment on Vercel. Configure the required server-side environment values in the deployment platform before enabling the corresponding provider checks.

## Portfolio notes

This project demonstrates practical full-stack engineering around API integration, cloud-service observability, secure configuration, dashboard UX, and normalization of heterogeneous external service responses into a consistent product experience.
