import { fetchVoice } from '@/lib/api';

const KEPT = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control'];

/** La voix d'un invité. L'iPhone la demande par morceaux et refuse de lire un son sans cela. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const voice = await fetchVoice((await params).id, request.headers.get('range'));
  if (!voice.ok) return new Response(null, { status: 404 });
  const headers = new Headers();
  for (const name of KEPT) { const value = voice.headers.get(name); if (value) headers.set(name, value); }
  return new Response(voice.body, { status: voice.status, headers });
}
