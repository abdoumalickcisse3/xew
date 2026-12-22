import { fetchPhoto } from '@/lib/api';

/** Les photos passent par le site : une invitation n'appelle qu'une adresse. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const photo = await fetchPhoto((await params).id);
  if (!photo.ok) return new Response(null, { status: 404 });
  return new Response(photo.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': photo.headers.get('cache-control') ?? 'no-store' } });
}
