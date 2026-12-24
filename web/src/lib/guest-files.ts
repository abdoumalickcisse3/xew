import 'server-only';

import { ApiError, sendGuestFile } from './api';

/** La limite du backend : au-delà, inutile de lire l'envoi. */
const MAX_BYTES = 9_000_000;

/** Passe une photo ou un mot au backend tel quel, et rend un message à montrer à l'invité. */
export async function forwardGuestFile(request: Request, slug: string, kind: 'memories' | 'words') {
  const type = request.headers.get('content-type') ?? '';
  if (!type.startsWith('multipart/form-data')) return Response.json({ message: 'Envoi illisible.' }, { status: 400 });
  if (!(Number(request.headers.get('content-length')) <= MAX_BYTES)) return Response.json({ message: 'Ce fichier est trop lourd.' }, { status: 413 });
  try {
    await sendGuestFile(slug, kind, type, await request.arrayBuffer());
    return Response.json({}, { status: 201 });
  } catch (e) {
    if (e instanceof ApiError && e.status === 422) return Response.json({ message: e.message }, { status: 422 });
    return Response.json({ message: 'L’envoi n’a pas marché. Réessayez dans un instant.' }, { status: e instanceof ApiError ? e.status : 502 });
  }
}
