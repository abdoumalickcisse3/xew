import { addPhoto } from '@/lib/customer';
import { forward } from '@/lib/guest-files';
import { customerToken } from '@/lib/session';

/** Une photo du client pour son invitation. Rend la liste de ses photos. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await customerToken();
  if (!token) return Response.json({ message: 'Redonne ton numéro pour continuer.' }, { status: 401 });
  const { id } = await params;
  return forward(request, async (type, body) => ({ photos: (await addPhoto(token, id, type, body)).photos }), 'L’envoi n’a pas marché. Réessaie dans un instant.');
}
