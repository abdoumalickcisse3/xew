import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { button, signIn, wedding } from './personne';

const API = process.env.XEW_API_URL ?? 'http://localhost:8080';
const WEB = process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000';
const image = (name: string) => join(__dirname, 'images', `${name}.jpg`);

test('après le paiement, le lieu et les photos arrivent dans l’invitation', async ({ page, context }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  context.on('weberror', (e) => errors.push(e.error().message));
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 14.7547, longitude: -17.4731, accuracy: 900 });
  await signIn(page);
  const { id, token } = await wedding(page, 'accepted_xof = 10000, paid_xof = 10000');
  const headers = { Authorization: `Bearer ${token}` };

  // La carte vient de Geoapify, avec une clé que les essais n'ont pas.
  const drawn = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="652" height="240"><rect width="652" height="240" fill="#cfe3dc"/></svg>')}`;
  await page.route('**/api/v1/events/*/map', (r) => r.fulfill({ json: { picture: drawn } }));
  await page.goto(`/creer?fete=${id}`);
  await expect(page.getByLabel('Carte du lieu')).toBeVisible();
  await expect(page.getByText('Fête bi, fan la di am ?')).toBeVisible();
  await button(page, 'Ma position').click();
  await expect(page.getByText('Ta position n’est pas assez précise.')).toBeVisible();
  await context.setGeolocation({ latitude: 14.7547, longitude: -17.4731, accuracy: 12 });
  await button(page, 'Ma position').click();
  await expect(page.getByText('Position gardée.')).toBeVisible();

  // Un lien illisible retient la personne, un bon lien remplace la position.
  const link = page.getByLabel('Lien Google Maps ou Yango');
  await link.fill('près du marché');
  await button(page, 'C’est bon').click();
  await expect(page.getByText('Je ne trouve pas le lieu dans ce lien.')).toBeVisible();
  await link.fill('https://www.google.com/maps/place/Yoff/@14.1,-17.1,15z/data=!3d14.7601!4d-17.4702');
  await button(page, 'C’est bon').click();

  // Le modèle : ceux de sa religion d'abord, un appui suffit pour passer à la suite.
  await expect(page.getByText('tànnal sa model')).toBeVisible();
  await expect(button(page, 'Modèle Bismillah Or')).toBeVisible();
  await button(page, 'Moderne').click();
  await expect(button(page, 'Modèle Bismillah Or')).toHaveCount(0);
  await button(page, 'Modèle Nuit Dorée').click();
  await expect(page.getByText('yónnee ma ay photos yu rafet')).toBeVisible();
  await expect(page.getByLabel('Style : fait')).toBeVisible();

  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Galerie').click();
  await (await chooser).setFiles(['couple', 'affiche', 'lieu'].map(image));
  await expect(button(page, 'Photo 3')).toBeVisible();
  await expect(page.getByLabel('Photos : fait')).toBeVisible();
  await button(page, 'Photo 2').click();
  await button(page, 'Enlever la photo 2').click();
  await expect(button(page, 'Photo 3')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);

  // De retour plus tard, tout est là.
  await page.reload();
  await expect(button(page, 'Photo 2')).toBeVisible();
  await button(page, 'Créer mon invitation').click();
  await expect(page.getByText('Xew mi ngi lay defar...')).toBeVisible();
  await expect(page.getByLabel('Affiche à imprimer : prêt')).toBeVisible({ timeout: 30_000 });
  // La vidéo est vraiment montée à ce moment-là.
  await expect(page.getByLabel('Vidéo d’annonce : prêt')).toBeVisible({ timeout: 120_000 });

  // L'aperçu montre le vrai résultat, avant la mise en ligne.
  await expect(page.getByRole('heading', { name: 'Ton invitation' })).toBeVisible({ timeout: 15_000 });
  for (const [tab, width] of [['Story', 1080], ['Imprimée', 1748], ['Vidéo', 720], ['PDF', 1620]] as const) {
    await page.getByRole('tab', { name: tab }).click();
    await expect.poll(() => page.locator('img[src*="/apercu/"]').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(width);
  }
  const pdf = (await page.locator('img[src*="/invitation.jpg"]').getAttribute('src'))!.replace('.jpg', '.pdf');
  expect((await (await page.request.get(pdf)).body()).toString('latin1')).toMatch(/^%PDF-[^]*\/URI \(http.+\/i\//);
  await page.getByRole('tab', { name: 'Vidéo' }).click();
  const video = (await page.locator('img[src*="/annonce.jpg"]').getAttribute('src'))!.replace('.jpg', '.mp4');
  const part = await page.request.get(video, { headers: { Range: 'bytes=0-99' } });
  expect([part.status(), part.headers()['content-type'], (await part.body()).length]).toEqual([206, 'video/mp4', 100]);
  await page.getByRole('tab', { name: 'Site' }).click();
  const opened = context.waitForEvent('page');
  await button(page, 'Voir le site en entier').click();
  const preview = await opened;
  await expect(preview.locator('[data-style="NUIT_DOREE"]')).toBeVisible();
  await preview.close();

  await button(page, 'Publier mon invitation').click();
  await expect(page.getByRole('heading', { name: 'Invitation bi pare na !' })).toBeVisible();
  const events: { id: string; slug: string }[] = await (await page.request.get(`${API}/api/v1/events`, { headers })).json();
  const site = await context.newPage();
  await site.goto(`${WEB}/i/${events.find((e) => e.id === id)!.slug}`);
  const pictures = site.locator('img[src^="/photos/"]');
  await expect(pictures).toHaveCount(3);
  for (const p of await pictures.all()) {
    // La couverture bouge sans arrêt : attendre qu'elle se pose ne finirait jamais.
    await p.evaluate((i) => i.scrollIntoView());
    await expect.poll(() => p.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(site.locator('meta[property="og:image"]')).toHaveAttribute('content', /^http.+\/photos\/[0-9a-f-]+$/);
  await expect(site.locator('a[href*="daddr=14.7601,-17.4702"]').first()).toBeAttached();
  expect(errors).toEqual([]);
});
