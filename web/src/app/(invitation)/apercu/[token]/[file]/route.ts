import { fetchPhoto, getPreview, type PublicEvent } from '@/lib/api';
import { drawPoster, FORMATS, guestInvitation } from '@/lib/poster';
import { byteRange } from '@/lib/range';
import { announcementVideo } from '@/lib/video';
import { hasTemplate } from '@/templates';

/** Les affiches, le PDF et la vidéo, fabriqués à la demande : ils suivent toujours la fiche. Les .jpg sont leurs images de couverture. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await params;
  if (!FILES.has(file)) return missing();
  const event = await getPreview(token);
  if (!event) return missing();
  switch (file) {
    case 'annonce.mp4':
    case 'annonce.jpg': {
      if (!hasTemplate(event)) return missing();
      const { film, cover: still } = await announcementVideo(event, await cover(event));
      return file === 'annonce.jpg' ? send(still, 'image/jpeg') : sendVideo(film, request.headers.get('range'));
    }
    case 'invitation.pdf':
    case 'invitation.jpg': {
      const { pdf, jpeg } = await guestInvitation(event, await cover(event));
      return file === 'invitation.jpg' ? send(jpeg, 'image/jpeg') : send(pdf, 'application/pdf', 'invitation.pdf');
    }
    default:
      return drawPoster(event, file === 'story.png' ? FORMATS.story : FORMATS.print, await cover(event));
  }
}

const FILES = new Set(['story.png', 'imprimee.png', 'annonce.mp4', 'annonce.jpg', 'invitation.pdf', 'invitation.jpg']);
const missing = () => new Response(null, { status: 404 });

async function cover({ photos: [first] }: PublicEvent) {
  const photo = first && (await fetchPhoto(first.slice('/photos/'.length)));
  return photo && photo.ok ? `data:image/jpeg;base64,${Buffer.from(await photo.arrayBuffer()).toString('base64')}` : undefined;
}

const send = (body: Buffer, type: string, name?: string) =>
  new Response(new Uint8Array(body), { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=300', ...(name && { 'Content-Disposition': `inline; filename="${name}"` }) } });

/** Un iPhone ne lit une vidéo que si le serveur sait en envoyer un morceau. */
function sendVideo(video: Buffer, range: string | null) {
  const headers = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=300', 'Content-Disposition': 'inline; filename="annonce.mp4"' };
  const part = byteRange(range, video.length);
  if (part === 'invalid') return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${video.length}` } });
  if (!part) return new Response(new Uint8Array(video), { headers });
  return new Response(new Uint8Array(video.subarray(part.start, part.end + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${part.start}-${part.end}/${video.length}` } });
}
