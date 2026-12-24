import { forwardGuestFile } from '@/lib/guest-files';

/** Une photo d'invité, envoyée depuis l'invitation. */
export const POST = async (request: Request, { params }: { params: Promise<{ slug: string }> }) => forwardGuestFile(request, (await params).slug, 'memories');
