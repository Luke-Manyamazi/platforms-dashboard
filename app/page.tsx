import { fetchAllPlatforms } from '@/lib/platforms';
import { Dashboard } from '@/components/dashboard';

export default async function Home() {
  const platforms = await fetchAllPlatforms();
  return <Dashboard initialData={platforms} serverTime={new Date().toISOString()} />;
}
