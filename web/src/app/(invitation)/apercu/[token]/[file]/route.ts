import { fetchPhoto, getPreview } from '@/lib/api';
import { drawPoster, FORMATS } from '@/lib/poster';
import { byteRange } from '@/lib/range';
import { announcementVideo } from '@/lib/video';

const POSTERS = { 'story.png': FORMATS.story, 'imprimee.png': FORMATS.print } as const;
const VIDEOS = { 'annonce.mp4': 'film', 'annonce.jpg': 'cover' } as const;

/** Les affiches et la vidéo, fabriquées à la demande : elles suivent toujours la fiche. */
export async function GET(request: Request, { params }: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await params;
  const format = Object.hasOwn(POSTERS, file) ? POSTERS[file as keyof typeof POSTERS] : undefined;
  const video = Object.hasOwn(VIDEOS, file) ? VIDEOS[file as keyof typeof VIDEOS] : undefined;
  const event = (format || video) && (await getPreview(token));
  if (!event) return new Response(null, { status: 404 });
  if (!format) {
    if (event.type !== 'WEDDING') return new Response(null, { status: 404 });
    const { film, cover } = await announcementVideo(event);
    if (video === 'film') return sendVideo(film, request.headers.get('range'));
    return new Response(new Uint8Array(cover), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=300' } });
  }
  const cover = event.photos[0] && (await fetchPhoto(event.photos[0].slice('/photos/'.length)));
  const photo = cover && cover.ok ? `data:image/jpeg;base64,${Buffer.from(await cover.arrayBuffer()).toString('base64')}` : undefined;
  return drawPoster(event, format, photo);
}

/** Un iPhone ne lit une vidéo que si le serveur sait en envoyer un morceau. */
function sendVideo(video: Buffer, range: string | null) {
  const headers = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=300', 'Content-Disposition': 'inline; filename="annonce-mariage.mp4"' };
  const part = byteRange(range, video.length);
  if (part === 'invalid') return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${video.length}` } });
  if (!part) return new Response(new Uint8Array(video), { headers });
  return new Response(new Uint8Array(video.subarray(part.start, part.end + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${part.start}-${part.end}/${video.length}` } });
}
