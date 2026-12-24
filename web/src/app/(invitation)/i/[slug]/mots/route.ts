import { forwardGuestFile } from '@/lib/guest-files';

/** Un mot d'invité, écrit ou à la voix. */
export const POST = async (request: Request, { params }: { params: Promise<{ slug: string }> }) => forwardGuestFile(request, (await params).slug, 'words');
