import type { PlatformData } from './types';
import { unconfigured, failed } from './types';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';

const META = { id: 'aws', name: 'AWS', url: 'https://console.aws.amazon.com', color: '#FF9900' };

// Common AWS services to link to — shown as quick-access "projects"
const AWS_SERVICES = [
  { name: 'IAM', url: 'https://console.aws.amazon.com/iam', meta: 'Identity & Access' },
  { name: 'S3', url: 'https://s3.console.aws.amazon.com', meta: 'Object Storage' },
  { name: 'Lambda', url: 'https://console.aws.amazon.com/lambda', meta: 'Serverless Functions' },
  { name: 'CloudWatch', url: 'https://console.aws.amazon.com/cloudwatch', meta: 'Monitoring & Logs' },
  { name: 'EC2', url: 'https://console.aws.amazon.com/ec2', meta: 'Virtual Machines' },
  { name: 'RDS', url: 'https://console.aws.amazon.com/rds', meta: 'Managed Databases' },
  { name: 'Billing', url: 'https://console.aws.amazon.com/billing', meta: 'Cost & Usage' },
];

export async function fetchAWS(): Promise<PlatformData> {
  // PD_* names are used on hosts like Netlify, whose AWS Lambda runtime reserves AWS_* variables.
  const keyId = process.env.PD_AWS_ACCESS_KEY_ID ?? process.env.AWS_ACCESS_KEY_ID;
  const secret = process.env.PD_AWS_SECRET_ACCESS_KEY ?? process.env.AWS_SECRET_ACCESS_KEY;
  if (!keyId || !secret)
    return unconfigured(META.id, META.name, META.url, META.color, 'PD_AWS_ACCESS_KEY_ID + PD_AWS_SECRET_ACCESS_KEY');

  const region = process.env.PD_AWS_REGION ?? process.env.AWS_REGION ?? 'us-east-1';

  try {
    const client = new STSClient({
      region,
      credentials: { accessKeyId: keyId, secretAccessKey: secret },
    });
    const identity = await client.send(new GetCallerIdentityCommand({}));
    const arn = identity.Arn ?? '';
    const username = arn.includes('/') ? arn.split('/').pop() : arn.split(':').pop();

    return {
      ...META,
      status: 'ok',
      statusMessage: 'Connected',
      metrics: [
        { label: 'Account ID', value: identity.Account ?? '—' },
        { label: 'Region', value: region },
        { label: 'User', value: username ?? '—' },
      ],
      projects: AWS_SERVICES.map((s) => ({ ...s, status: 'ok' as const })),
      projectsLabel: 'Services',
      lastChecked: new Date().toISOString(),
    };
  } catch (e) {
    return failed(META.id, META.name, META.url, META.color, (e as Error).message);
  }
}
