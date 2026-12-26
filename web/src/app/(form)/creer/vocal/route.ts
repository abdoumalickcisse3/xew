import { sendVoiceNote } from '@/lib/customer';
import { forward } from '@/lib/guest-files';

/** Une fête racontée à la voix, pour l'équipe Xew. */
export const POST = (request: Request) => forward(request, sendVoiceNote, 'Ton message n’est pas parti. Réessaie dans un instant.');
