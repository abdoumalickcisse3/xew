import { fetchPhoto, getPreview } from '@/lib/api';
import { drawPoster, FORMATS } from '@/lib/poster';

const FILES = { 'story.png': FORMATS.story, 'imprimee.png': FORMATS.print } as const;

/** Les affiches, dessinées à la demande : elles suivent toujours la fiche. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await params;
  const format = Object.hasOwn(FILES, file) ? FILES[file as keyof typeof FILES] : undefined;
  const event = format && (await getPreview(token));
  if (!event) return new Response(null, { status: 404 });
  const cover = event.photos[0] && (await fetchPhoto(event.photos[0].slice('/photos/'.length)));
  const photo = cover && cover.ok ? `data:image/jpeg;base64,${Buffer.from(await cover.arrayBuffer()).toString('base64')}` : undefined;
  return drawPoster(event, format, photo);
}
