import { execSync } from 'node:child_process';
import { type Browser, expect, type Page, test } from '@playwright/test';

const LOGS = process.env.XEW_LOGS ?? 'docker logs xew-backend-1 2>&1';
const KEY = process.env.XEW_ADMIN_TOKEN ?? '';
const YEAR = new Date().getFullYear() + 1;
const newPhone = () => `77${Math.floor(1_000_000 + Math.random() * 9_000_000)}`;
const codeFor = (phone: string) => {
  const code = execSync(LOGS, { encoding: 'utf8', maxBuffer: 1e8 }).match(new RegExp(`\\+221${phone} : (\\d{4})(?![\\s\\S]*\\+221${phone} : )`))?.[1];
  if (!code) throw new Error('Aucun code dans le journal du backend');
  return code;
};
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const title = (page: Page) => page.getByRole('heading', { level: 1 });
const next = (page: Page) => page.locator('.foot .cta').click();

const agree = (page: Page) => button(page, /^J’accepte que Xew garde/).click();

async function when(page: Page, day: string, hour: string, place: string) {
  await page.getByLabel('Le jour').fill(`${YEAR}-06-${day}`);
  await page.getByLabel('L’heure').fill(hour);
  await page.getByLabel('Le lieu').fill(place);
  await next(page);
}
async function giveNumber(page: Page, phone: string) {
  await page.getByLabel('Numéro WhatsApp').fill(phone);
  await next(page);
  await expect(title(page)).toHaveText('Le code reçu sur WhatsApp');
  await page.getByLabel('Code à 4 chiffres').fill(codeFor(phone));
  await next(page);
}
async function team(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/commandes');
  await page.getByLabel('Clé').fill(KEY);
  await button(page, 'Voir les commandes').click();
  await expect(button(page, 'Fermer')).toBeVisible();
  return page;
}

test('un client crée sa fête, paie par Wave et reçoit son invitation', async ({ page, browser }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const phone = newPhone(), bride = `Awa${phone.slice(-5)}`;

  await page.goto('/creer');
  await button(page, 'Créer mon invitation').click();
  await button(page, /Un mariage/).click();
  await next(page);
  await expect(page.locator('.foot')).toContainText('Il me faut les deux prénoms.');
  await page.getByLabel('La mariée').fill(`${bride} Diop`);
  await page.getByLabel('Le marié').fill('Cheikh Fall');

  // Une page fermée par erreur ne fait rien perdre, et le retour du téléphone revient d'un écran.
  await page.reload();
  await button(page, `Continuer pour ${bride} & Cheikh`).click();
  await expect(title(page)).toHaveText('Quelle cérémonie ?');
  await page.goBack();
  await expect(page.getByLabel('Le marié')).toHaveValue('Cheikh Fall');
  await next(page);

  await button(page, 'Musulmane').click();
  await expect(page.getByText('Coche d’abord la case')).toBeVisible();
  await agree(page);
  await button(page, 'Musulmane').click();
  await button(page, /^Takk/).click();
  await button(page, /^Réception/).click();
  await next(page);
  await when(page, '12', '17:00', 'Mosquée de Yoff');
  await button(page, /^Le même jour/).click();
  await when(page, '12', '20:00', 'Salle Téranga');
  await expect(button(page, /^Réception/)).toHaveAttribute('aria-pressed', 'true');
  await next(page);
  await button(page, /^Le site complet/).click();
  await next(page);

  // La vraie affiche, avec les prénoms tapés.
  await expect(page.locator('.strip .here .affiche')).toContainText(bride);
  await button(page, 'Modèle suivant').click();
  await expect(page.locator('.named strong')).toHaveText('Portes bordeaux');
  await next(page);
  await giveNumber(page, phone);

  await expect(title(page)).toHaveText('Relis bien avant de payer');
  await next(page);
  await expect(page.locator('.foot')).toContainText('Coche la case');
  await button(page, /Salle Téranga/).click();
  await page.getByLabel('Le lieu').fill('Salle Yengoulène');
  await next(page);
  await expect(page.locator('.sum')).toContainText('Salle Yengoulène');
  await button(page, /^Les prénoms et les dates sont justes/).click();
  await next(page);
  await expect(title(page)).toContainText('avec Wave');
  await expect(page.locator('.wave')).toContainText('77 000 00 00');
  const reference = (await page.locator('.wave').textContent())!.match(/XEW-\d+/)![0];
  await next(page);
  await expect(title(page)).toHaveText('On vérifie ton paiement');

  // L'équipe ne trouve d'abord rien, puis l'argent arrive.
  const office = await team(browser);
  const order = office.locator('article', { hasText: reference });
  await order.getByRole('button', { name: 'Je n’ai rien reçu' }).click();
  await expect(page.getByText('Nous ne trouvons pas encore ton argent')).toBeVisible({ timeout: 20_000 });
  await next(page);
  await office.reload();
  await order.getByRole('button', { name: 'J’ai reçu l’argent' }).click();
  await expect(order).toContainText('le client ajoute ses photos');
  await expect(title(page)).toContainText('Paiement reçu', { timeout: 20_000 });

  await page.locator('#photo').setInputFiles('public/site/porte.webp');
  await expect(page.locator('.shots img')).toHaveCount(1);
  await button(page, /^Coller un lien/).click();
  await page.getByLabel('Le lien du lieu').fill('https://www.google.com/maps/@14.7546,-17.4899,17z');
  await button(page, 'Garder ce lieu').click();
  await expect(page.getByText('La position est gardée')).toBeVisible();
  await next(page);
  await expect(title(page)).toContainText('c’est prêt');
  await expect.poll(() => page.locator('.done img').evaluate((i: HTMLImageElement) => i.naturalWidth), { timeout: 30_000 }).toBeGreaterThan(0);
  const site = (await page.getByRole('link', { name: 'Voir le site' }).getAttribute('href'))!;
  expect((await page.request.get(site)).status()).toBe(200);

  // Le lien reçu sur WhatsApp rouvre la fête là où elle en est ; ailleurs, il demande d'abord le numéro.
  await page.reload();
  await expect(title(page)).toContainText('c’est prêt');
  const other = await (await browser.newContext()).newPage();
  await other.goto(page.url());
  await expect(title(other)).toHaveText('Retrouve ta fête');
  expect(errors).toEqual([]);
});

test('un baptême se prépare avec un prénom secret, que la famille dévoile le jour venu', async ({ page, browser }) => {
  test.setTimeout(120_000);
  const phone = newPhone();
  await page.goto('/creer');
  await button(page, 'Créer mon invitation').click();
  await button(page, /Un baptême/).click();
  await button(page, 'Une fille').click();
  await next(page);
  await expect(page.locator('.foot')).toContainText('prénom');
  await button(page, /^Garder le prénom secret/).click();
  await next(page);
  await agree(page);
  await button(page, 'Musulmane').click();
  await page.getByLabel('La maman').fill('Awa Diop');
  await page.getByLabel('Le papa').fill('Modou Fall');
  await page.getByLabel(/L’homonyme/).fill('Aïssatou Ndiaye');
  await next(page);
  await button(page, /^Cérémonie du prénom/).click();
  await next(page);
  await when(page, '12', '10:00', 'Sacré-Cœur 3, Dakar');
  await button(page, /^Le site complet/).click();
  await next(page);
  await expect(page.locator('.strip .here .affiche')).toContainText('Un prénom');
  await expect(page.locator('.named small')).toHaveText('1 sur 7');
  await next(page);
  await giveNumber(page, phone);
  await expect(page.locator('.sum')).toContainText('Prénom gardé secret');
  await button(page, /^Les prénoms et les dates sont justes/).click();
  await next(page);
  const reference = (await page.locator('.wave').textContent())!.match(/XEW-\d+/)![0];
  await next(page);
  const office = await team(browser);
  await office.locator('article', { hasText: reference }).getByRole('button', { name: 'J’ai reçu l’argent' }).click();
  await expect(title(page)).toContainText('Paiement reçu', { timeout: 20_000 });
  await next(page);

  const site = (await page.getByRole('link', { name: 'Voir le site' }).getAttribute('href'))!;
  expect(await (await page.request.get(site)).text()).toContain('sera donné');
  await page.getByLabel('Le prénom').fill('Mariama');
  await button(page, 'Dévoiler le prénom').click();
  await expect(title(page)).toContainText('Mariama');
  expect(await (await page.request.get(site)).text()).toContain('Baptême de Mariama');
});

test('les amis préparent un anniversaire surprise, et les invités gardent le secret', async ({ page, browser }) => {
  test.setTimeout(120_000);
  const phone = newPhone();
  await page.goto('/creer');
  await button(page, 'Créer mon invitation').click();
  await button(page, /Un anniversaire/).click();
  await page.getByLabel('Son prénom').fill('Awa');
  await next(page);
  await expect(page.locator('.foot')).toContainText('l’âge');
  await page.getByLabel('Son âge').fill('40');
  await expect(page.locator('.proof')).toContainText('Awa a 40 ans');
  await button(page, /^Ne pas dire l’âge/).click();
  await next(page);
  await button(page, /^Ses proches/).click();
  await page.getByLabel('Vos prénoms').fill('Bineta et Cheikh');
  await page.getByLabel(/^Tout le monde caché/).fill('19:30');
  await expect(page.locator('.proof')).toContainText('Chut, Awa ne sait rien');
  await next(page);
  await button(page, /^Dîner/).click();
  await next(page);
  await when(page, '12', '20:00', 'Les Almadies');
  await page.getByLabel(/^La tenue/).fill('Une touche de rouge');
  await button(page, /^Demander les allergies/).click();
  await next(page);
  await button(page, /^Le site complet/).click();
  await next(page);
  await expect(page.locator('.named small')).toHaveText('1 sur 5');
  await button(page, 'Modèle suivant').click();
  await expect(page.locator('.strip .here .affiche')).toContainText('ne sait rien');
  await next(page);
  await expect(page.locator('.page')).toContainText('jamais celui de la personne fêtée');
  await giveNumber(page, phone);
  await expect(page.locator('.sum')).toContainText('L’âge reste secret');
  await expect(page.locator('.sum')).not.toContainText('Cérémonie');
  await button(page, /^Les prénoms et les dates sont justes/).click();
  await next(page);
  const reference = (await page.locator('.wave').textContent())!.match(/XEW-\d+/)![0];
  await next(page);
  const office = await team(browser);
  await office.locator('article', { hasText: reference }).getByRole('button', { name: 'J’ai reçu l’argent' }).click();
  await expect(title(page)).toContainText('Paiement reçu', { timeout: 20_000 });
  await next(page);
  const site = await (await page.request.get((await page.getByRole('link', { name: 'Voir le site' }).getAttribute('href'))!)).text();
  expect(site).toContain('Gardez le secret');
  expect(site, 'l’âge caché ne part pas avec la page').not.toMatch(/40\s?ans/);
});

test('un message vocal devient une fiche que le client retrouve', async ({ browser }) => {
  const phone = newPhone();
  // Un vrai micro n'existe pas ici : le navigateur en joue un.
  const speaker = await browser.browserType().launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const page = await speaker.newPage({ baseURL: process.env.XEW_WEB_URL ?? 'http://localhost:3000' });
  await page.goto('/creer');
  await button(page, 'Je préfère le dire à la voix').click();
  await next(page);
  await expect(page.locator('.foot')).toContainText('Touche le micro');
  await button(page, 'Commencer à parler').click();
  await page.waitForTimeout(1500);
  await button(page, 'Arrêter').click();
  await page.getByLabel('Numéro WhatsApp').fill(phone);
  await next(page);
  await expect(title(page)).toHaveText('Message bien reçu');
  await speaker.close();

  const office = await team(browser);
  await office.locator('article', { hasText: phone }).getByRole('link', { name: 'Remplir sa fiche' }).click();
  await expect(office.locator('.heard')).toContainText(phone);
  // L'équipe entend d'abord de quelle fête il s'agit.
  await button(office, /Un mariage/).click();
  await office.getByLabel('La mariée').fill('Ndèye Sarr');
  await office.getByLabel('Le marié').fill('Paul Mendy');
  await next(office);
  await button(office, 'Chrétienne').click();
  await button(office, /^Messe/).click();
  await next(office);
  await when(office, '20', '11:00', 'Cathédrale de Dakar');
  await button(office, /^La vidéo, l’affiche et le PDF/).click();
  await next(office);
  await expect(office.locator('.named small')).toHaveText('1 sur 6');
  await next(office);
  await expect(office.locator('.sum')).toContainText('Cathédrale de Dakar');
  await next(office);
  await expect(title(office)).toHaveText('La fiche est créée');

  const client = await (await browser.newContext()).newPage();
  await client.goto('/creer');
  await button(client, 'J’ai déjà une fête').click();
  await giveNumber(client, phone);
  await expect(title(client)).toHaveText('Relis bien avant de payer');
  await expect(client.locator('.total')).toContainText(/^\D*5\s000/);

  // L'équipe a noté une messe : c'est au client d'accepter que Xew le garde.
  await button(client, 'Compléter ma fiche').click();
  await expect(title(client)).toHaveText('Quelle cérémonie ?');
  await agree(client);
  await button(client, 'Chrétienne').click();
  await expect(title(client)).toHaveText('Relis bien avant de payer');

  // Le client change d'avis et efface tout.
  await button(client, 'Effacer cette fête').click();
  await button(client, 'Garder ma fête').click();
  await button(client, 'Effacer cette fête').click();
  await button(client, 'Oui, effacer').click();
  await expect(button(client, 'Créer mon invitation')).toBeVisible();
  await button(client, 'J’ai déjà une fête').click();
  await expect(client.locator('.err')).toBeVisible();
});

test('les commandes restent fermées sans la bonne clé', async ({ page }) => {
  await page.goto('/commandes');
  await page.getByLabel('Clé').fill('pas-la-bonne');
  await button(page, 'Voir les commandes').click();
  await expect(page.locator('.err')).toBeVisible();
  expect((await page.request.get('/commandes/voix/3f0c0f0e-0000-4000-8000-000000000000')).status()).toBeGreaterThanOrEqual(400);
});
