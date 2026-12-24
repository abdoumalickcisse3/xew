import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { button, partyToday, signIn, wedding } from './personne';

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
  // Avant la fête, le site ne montre que les préparatifs. L'album entier vient après.
  const small = site.locator('#album .pola img');
  await expect(small).toHaveCount(1);
  await site.locator('#album').evaluate((e) => e.scrollIntoView());
  await expect.poll(() => small.first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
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

test('les mariés racontent leur histoire, puis choisissent ce que les invités ont envoyé', async ({ page, context }) => {
  test.setTimeout(60_000);
  await signIn(page);
  const { id } = await wedding(page, "accepted_xof = 75000, paid_xof = 75000, status = 'PUBLISHED'", ['BEFORE', 'DURING', 'AFTER']);
  await page.goto(`/espace?fete=${id}`);
  await button(page, /^Histoire et tenue :/).click();
  await page.getByLabel('Quand, date 1').fill('2019');
  await button(page, 'Enregistrer').click();
  await expect(page.getByText('Chaque date a besoin')).toBeVisible();
  await page.getByLabel('Titre, date 1').fill('La rencontre');
  await button(page, 'Vert, les dames').click();
  await button(page, 'Or, les dames').click();
  await button(page, 'Enregistrer').click();
  await expect(page.getByRole('heading', { name: 'Mon événement' })).toBeVisible();

  const slug = await page.evaluate(async (e) => (await (await fetch(`/api/v1/events/${e}`, { headers: { Authorization: `Bearer ${sessionStorage.getItem('xew_token')}` } })).json()).slug, id);
  const site = await context.newPage();
  const open = async () => {
    await site.goto(`${process.env.EXPO_PUBLIC_WEB_URL ?? 'http://localhost:3000'}/i/${slug}`);
    await site.locator('.intro').click();
    await expect(site.locator('.intro')).toBeHidden({ timeout: 6000 });
  };
  await open();
  await expect(site.locator('#histoire')).toContainText('La rencontre');
  await expect(site.locator('#tenue')).toContainText('Vert et or');

  // Le jour de la fête, une invitée envoie une photo et un mot.
  partyToday(id);
  await open();
  await expect(site.locator('#maintenant')).toBeVisible();
  await site.locator('#vos-photos input:not([type=file])').fill('Awa');
  await site.locator('#vos-photos input[type=file]').setInputFiles(image('lieu'));
  await expect(site.locator('#vos-photos [role=status]')).toContainText(/merci/i);
  await site.locator('#mots input').fill('Awa');
  await site.locator('#mots textarea').fill('Que du bonheur !');
  await site.locator('#mots button.send').click();
  await expect(site.locator('#mots')).toContainText(/merci/i);

  // Rien ne paraît avant l'accord des mariés.
  await open();
  await expect(site.locator('#mots')).not.toContainText('Que du bonheur');
  await page.reload();
  await button(page, '2 à regarder, envoyés par tes invités').click();
  await expect(page.getByText('« Que du bonheur ! »')).toBeVisible();
  await button(page, 'Garder ce mot').click();
  await expect(page.getByText('Sur le site', { exact: true })).toHaveCount(1);
  await button(page, 'Enlever cette photo').click();
  await button(page, 'Oui, enlever cette photo').click();
  await expect(page.getByLabel('Photo envoyée par Awa')).toHaveCount(0);
  await open();
  await expect(site.locator('#mots')).toContainText('Que du bonheur');
  await expect(site.locator('#vos-photos .pola')).toHaveCount(0);
});
