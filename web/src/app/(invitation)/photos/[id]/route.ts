import { fetchPhoto } from '@/lib/api';

/** Les photos passent par le site : une invitation n'appelle qu'une adresse. `?petite` donne celle des grilles. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const photo = await fetchPhoto((await params).id, new URL(request.url).searchParams.has('petite'));
  if (!photo.ok) return new Response(null, { status: 404 });
  return new Response(photo.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': photo.headers.get('cache-control') ?? 'no-store' } });
}
