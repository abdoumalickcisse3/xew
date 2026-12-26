import { fetchVoice } from '@/lib/api';
import { passSound } from '@/lib/range';

/** La voix d'un invité. L'iPhone la demande par morceaux et refuse de lire un son sans cela. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return passSound(await fetchVoice((await params).id, request.headers.get('range')));
}
