// Prépare public/affiches/ : de quoi dessiner les vraies affiches des modèles dans le navigateur, pendant que le client
// remplit le formulaire. Rien n'est copié à la main : c'est le code de chaque `poster.tsx`, avec ses images déjà faites.
// Lancé tout seul avant `npm run dev` et `npm run build`.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';

const WEB = join(import.meta.dirname, '..');
const OUT = join(WEB, 'public/affiches');
process.chdir(WEB);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

/** Les modules du serveur, remplacés. `picture` est le seul que les affiches appellent vraiment. */
const swap = (modules) => ({
  name: 'serveur',
  setup(b) {
    b.onResolve({ filter: /^(server-only|next\/og|sharp|node:.*|\.\.?\/.*picture)$/ }, ({ path }) => {
      const name = path.endsWith('picture') ? 'picture' : path;
      return name in modules ? { path: name, namespace: 'faux' } : undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'faux' }, ({ path }) => ({ contents: modules[path], loader: 'js' }));
  },
});
const ELEMENT = 'export class ImageResponse { constructor(element) { this.element = element; } }';
const common = { entryPoints: ['scripts/posters-entry.ts'], bundle: true, write: false, jsx: 'automatic', tsconfig: 'tsconfig.json', logLevel: 'warning' };

// 1. Chaque affiche se dessine une fois ici, et chaque image qu'elle demande est gardée en petit.
const forNode = await build({ ...common, platform: 'node', format: 'cjs', external: ['sharp'], plugins: [swap({ 'server-only': '', 'next/og': ELEMENT, picture: 'export const picture = (key, make) => globalThis.keepPicture(key, make);' })] });
const pictures = {};
globalThis.keepPicture = async (key, make) => {
  const src = await make();
  if (!pictures[key]) {
    const small = await sharp(Buffer.from(src.slice(src.indexOf(',') + 1), 'base64')).resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    const file = `${createHash('sha256').update(small).digest('hex').slice(0, 12)}.webp`;
    await writeFile(join(OUT, file), small);
    pictures[key] = `/affiches/${file}`;
  }
  return src;
};
const module = { exports: {} };
new Function('require', 'module', 'exports', forNode.outputFiles[0].text)(createRequire(join(WEB, 'x.js')), module, module.exports);
const { STYLES, draw } = module.exports;
const EXAMPLE = { religion: 'MUSLIM', names: ['Khady', 'Ibrahima'], moments: [{ name: 'Réception', main: true, date: '2027-06-12', time: '19:00', place: 'Dakar', landmark: null }], site: true };
for (const style of STYLES) {
  for (const religion of ['MUSLIM', 'CHRISTIAN']) {
    await draw(style, { ...EXAMPLE, religion });
  }
}

// 2. Le même code pour le navigateur, qui retrouve ces images par leur clé.
const node = { 'node:fs/promises': 'export const readFile = async () => undefined;', 'node:path': "export const join = (...parts) => parts.join('/');", sharp: 'export default () => undefined;' };
const forBrowser = await build({
  ...common, platform: 'browser', format: 'esm', minify: true, charset: 'utf8',
  // Seul le dossier des images et des polices en a besoin, et rien n'est lu ici.
  banner: { js: 'const process={cwd:()=>""};' },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.XEW_WEB_URL': '"https://xew"' },
  plugins: [swap({ ...node, 'server-only': '', 'next/og': ELEMENT, picture: `const P = ${JSON.stringify(pictures)}; export const picture = async (key) => P[key];` })],
});
await writeFile(join(OUT, 'affiches.mjs'), forBrowser.outputFiles[0].text);
// Un modèle qui ne se dessine pas ici laisserait un cadre vide au client : mieux vaut arrêter la construction.
const browser = await import(pathToFileURL(join(OUT, 'affiches.mjs')).href);
for (const style of STYLES) await browser.draw(style, EXAMPLE);

// 3. Les polices des affiches. Le navigateur ne charge que celles du modèle affiché.
const fonts = [...(await readFile('src/templates/shared/draw.ts', 'utf8')).matchAll(/\['([^']+)', '([^']+\.woff)', (\d+), '(\w+)'\]/g)];
if (!fonts.length) throw new Error('La liste des polices de shared/draw.ts a changé de forme');
await Promise.all(fonts.map(([, , file]) => cp(join('assets/fonts', file), join(OUT, file))));
await writeFile(join(OUT, 'polices.css'), fonts.map(([, name, file, weight, style]) => `@font-face{font-family:"${name}";font-weight:${weight};font-style:${style};font-display:swap;src:url(/affiches/${file})}`).join('\n'));
console.log(`Affiches du formulaire : ${STYLES.length} modèles, ${Object.keys(pictures).length} images`);
