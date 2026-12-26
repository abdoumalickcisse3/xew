import { fetchVoiceNote } from '@/lib/api';
import { passSound } from '@/lib/range';
import { teamToken } from '@/lib/session';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const team = await teamToken();
  if (!team) return new Response(null, { status: 404 });
  return passSound(await fetchVoiceNote((await params).id, request.headers.get('range'), team));
}
