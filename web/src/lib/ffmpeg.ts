import 'server-only';

import { spawn } from 'node:child_process';

/** Lance ffmpeg. Il est dans l'image Docker ; sur un ordinateur, XEW_FFMPEG peut donner son chemin. */
export const ffmpeg = (args: string[]) =>
  new Promise<void>((done, fail) => {
    const child = spawn(/* turbopackIgnore: true */ process.env.XEW_FFMPEG ?? 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-filter_complex_threads', '2', '-threads', '2', ...args], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 180_000, killSignal: 'SIGKILL' });
    let errors = '';
    child.stderr.on('data', (d) => { errors = (errors + d).slice(-2000); });
    child.on('error', fail);
    child.on('close', (code) => (code === 0 ? done() : fail(new Error(`ffmpeg s'est arrêté (${code}) : ${errors}`))));
  });
