import { fetchAlbum } from '@/lib/api';

/** Toutes les photos de l'album en un fichier. Il passe au fil de l'eau, sans jamais tenir entier dans la mémoire. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const album = await fetchAlbum((await params).slug, request.signal);
  if (!album.ok) return new Response('Album introuvable', { status: 404 });
  return new Response(album.body, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': album.headers.get('content-disposition') ?? 'attachment', 'Cache-Control': 'no-store' } });
}
