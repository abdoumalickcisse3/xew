import 'server-only';

import { ApiError, sendGuestFile } from './api';

/** La limite du backend : au-delà, inutile de lire l'envoi. */
const MAX_BYTES = 9_000_000;

/** Passe un fichier au backend tel quel, et rend un message à montrer à la personne si l'envoi échoue. */
export async function forward(request: Request, send: (type: string, body: ArrayBuffer) => Promise<unknown>, failed: string) {
  const type = request.headers.get('content-type') ?? '';
  if (!type.startsWith('multipart/form-data')) return Response.json({ message: 'Envoi illisible.' }, { status: 400 });
  if (!(Number(request.headers.get('content-length')) <= MAX_BYTES)) return Response.json({ message: 'Ce fichier est trop lourd.' }, { status: 413 });
  try {
    return Response.json((await send(type, await request.arrayBuffer())) ?? {}, { status: 201 });
  } catch (e) {
    // Ces deux-là sont écrits pour la personne : fichier refusé, ou trop d'envois.
    if (e instanceof ApiError && (e.status === 422 || e.status === 429)) return Response.json({ message: e.message }, { status: e.status });
    return Response.json({ message: failed }, { status: e instanceof ApiError ? e.status : 502 });
  }
}

/** Une photo ou un mot d'invité. */
export const forwardGuestFile = (request: Request, slug: string, kind: 'memories' | 'words') => forward(request, (type, body) => sendGuestFile(slug, kind, type, body), 'L’envoi n’a pas marché. Réessayez dans un instant.');
