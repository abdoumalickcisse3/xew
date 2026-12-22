import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { button, signIn, wedding } from './personne';

const API = process.env.XEW_API_URL ?? 'http://localhost:8080';
const image = (name: string) => join(__dirname, 'images', `${name}.jpg`);

test('une fois en ligne, la fête a son espace, ses réponses et son album', async ({ page, context }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  context.on('weberror', (e) => errors.push(e.error().message));
  await signIn(page);
  const { id, token } = await wedding(page, 'accepted_xof = 75000, paid_xof = 75000', ['BEFORE', 'DURING', 'AFTER']);
  const published = await page.request.post(`${API}/api/v1/events/${id}/publish`, { headers: { Authorization: `Bearer ${token}` } });
  const { slug } = await published.json();
  for (const reply of [{ name: 'Awa Diop', attending: true, partySize: 3, message: 'Félicitations !' }, { name: 'Moussa Sarr', attending: false, partySize: 1 }]) {
    expect((await page.request.post(`${API}/api/v1/public/events/${slug}/replies`, { data: reply })).status()).toBe(201);
  }

  await page.getByRole('tab', { name: 'Événements' }).click();
  await page.getByText('Khady & Ibrahima').filter({ visible: true }).click();
  await expect(page.getByRole('heading', { name: 'Mon événement' })).toBeVisible();
  await expect(page.getByText('Album · Aucune photo')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);

  await button(page, '3 invités confirmés').click();
  await expect(page.getByLabel('Oui : 1')).toBeVisible();
  await expect(page.getByLabel('Non : 1')).toBeVisible();
  await expect(page.getByText('« Félicitations ! »')).toBeVisible();
  await button(page, 'Retour').click();

  await button(page, /^Invitation :/).click();
  await expect(page.getByText(`/i/${slug}`)).toBeVisible();
  await button(page, 'Aller à mon événement').click();

  // L'album : la fête est à venir, les photos vont donc dans « Avant ».
  await button(page, /^Album :/).click();
  await expect(page.getByText('Elles iront dans « Avant ».')).toBeVisible();
  let chooser = page.waitForEvent('filechooser');
  await button(page, 'Ajouter des photos').click();
  await (await chooser).setFiles(['couple', 'affiche'].map(image));
  await expect(page.getByText('Khady & Ibrahima · 2 photos')).toBeVisible();
  await page.getByRole('tab', { name: 'Pendant' }).click();
  await expect(page.getByText('Pas encore de photo ici.')).toBeVisible();
  chooser = page.waitForEvent('filechooser');
  await button(page, 'Ajouter des photos').click();
  await (await chooser).setFiles([image('lieu')]);
  await expect(page.getByText('Khady & Ibrahima · 3 photos')).toBeVisible();

  await page.getByRole('tab', { name: 'Tout' }).click();
  await button(page, 'Photo 2').click();
  await expect(page.getByText('2 / 3')).toBeVisible();
  await button(page, 'Enlever cette photo').click();
  await button(page, 'Oui, enlever cette photo').click();
  await expect(page.getByText('Khady & Ibrahima · 2 photos')).toBeVisible();

  // Les invités voient l'album sur le site, en petit puis en grand.
  const site = await context.newPage();
  await site.goto(`${process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000'}/i/${slug}`);
  await site.locator('.intro').click();
  await expect(site.locator('.intro')).toBeHidden({ timeout: 6000 });
  const small = site.locator('#album img[src$="?petite"]');
  await expect(small).toHaveCount(2);
  await site.locator('#album').evaluate((e) => e.scrollIntoView());
  await expect.poll(() => small.first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await site.getByRole('button', { name: 'Agrandir la photo 1, avant' }).click();
  await site.getByRole('button', { name: 'Photo suivante' }).filter({ visible: true }).click();
  await expect(site.locator('#album dialog img')).toHaveAttribute('alt', 'Khady & Ibrahima, photo 2');
  expect(errors).toEqual([]);
});

test('sans la formule souvenirs, l’album l’explique', async ({ page }) => {
  await signIn(page);
  const { id } = await wedding(page, "accepted_xof = 60000, paid_xof = 60000, status = 'PUBLISHED'");
  await page.goto(`/espace?fete=${id}`);
  await expect(page.getByText('Pas dans ta formule')).toBeVisible();
  await button(page, /^Album :/).click();
  await expect(page.getByText('Pour l’ajouter à cette fête, écris à l’équipe Xew.')).toBeVisible();
});
