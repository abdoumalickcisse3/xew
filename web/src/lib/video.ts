import 'server-only';

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { templateOf } from '@/templates';
import type { PublicEvent } from './api';
import { ffmpeg } from './ffmpeg';

const FOLDER = join(tmpdir(), 'xew-videos');
const KEPT_DAYS = 7;
/** À augmenter quand le modèle change : les vidéos déjà faites ne servent plus. */
const VERSION = 1;

type Video = { film: Buffer; cover: Buffer };
const making = new Map<string, Promise<Video>>();
let queue: Promise<unknown> = Promise.resolve();

/** La vidéo d'annonce de cette fiche et son image de couverture. Fabriquée une fois, puis gardée ; une fiche modifiée en donne une nouvelle. */
export function announcementVideo(event: PublicEvent, photo?: string): Promise<Video> {
  const template = templateOf(event);
  const shown = template.photoInVideo ? photo : undefined;
  const { type, names, baby, moments, religion, style } = event;
  const key = createHash('sha256').update(JSON.stringify([VERSION, type, names, baby, moments, religion, style, shown])).digest('hex');
  let video = making.get(key);
  if (!video) {
    video = make(key, () => template.filmAnnouncement(event, join(FOLDER, `${key}.mp4.part`), shown)).finally(() => making.delete(key));
    making.set(key, video);
  }
  return video;
}

async function make(key: string, film: () => Promise<void>) {
  const file = join(FOLDER, `${key}.mp4`);
  const cover = join(FOLDER, `${key}.jpg`);
  const read = async () => ({ film: await readFile(file), cover: await readFile(cover) });
  const kept = await read().catch(() => undefined);
  if (kept) return kept;
  // Une seule à la fois : le serveur a peu de mémoire, et le site doit continuer à répondre.
  const mine = queue.then(async () => {
    await mkdir(FOLDER, { recursive: true });
    await clean();
    await film();
    // Cinq secondes avant la fin, l'invitation est complète à l'écran.
    await ffmpeg(['-sseof', '-5.5', '-i', `${file}.part`, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '3', cover]);
    await rename(`${file}.part`, file);
    return read();
  });
  queue = mine.catch(() => {});
  return mine;
}

async function clean() {
  for (const name of await readdir(FOLDER)) {
    const file = join(FOLDER, name);
    const { mtimeMs } = await stat(file);
    if (Date.now() - mtimeMs > KEPT_DAYS * 864e5) await rm(file, { force: true });
  }
}
