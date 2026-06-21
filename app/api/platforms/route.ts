import { fetchAllPlatforms } from '@/lib/platforms';

export async function GET() {
  const platforms = await fetchAllPlatforms();
  return Response.json(platforms);
}
