import { execSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const LOGS = process.env.XEW_LOGS ?? 'docker logs xew-backend-1 2>&1';
const numero = () => `77${Math.floor(1_000_000 + Math.random() * 9_000_000)}`;
const codeRecu = (phone: string) => {
  const code = execSync(LOGS, { encoding: 'utf8', maxBuffer: 1e8 }).match(new RegExp(`\\+221${phone} : (\\d{4})(?![\\s\\S]*\\+221${phone} : )`))?.[1];
  if (!code) throw new Error('Aucun code dans le journal du backend');
  return code;
};
const taper = async (page: Page, chiffres: string) => {
  for (const c of chiffres) await page.getByRole('button', { name: c, exact: true }).click();
};

test('une personne se connecte sans clavier, puis se déconnecte', async ({ page, context }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => r.status() >= 400 && erreurs.push(`${r.status()} ${r.url()}`));
  const phone = numero();

  await page.goto('/');
  await page.waitForURL('**/langue');
  const voix = page.waitForResponse(/\/voice\/wo-langue\.mp3$/);
  await page.getByRole('button', { name: 'Écouter en wolof' }).click();
  expect((await voix).ok()).toBe(true);
  await page.getByRole('button', { name: /^Wolof/ }).click();

  await expect(page.getByRole('heading', { name: 'Ton numéro' })).toBeVisible();
  await taper(page, phone);
  await page.getByRole('button', { name: 'Recevoir le code' }).click();

  await expect(page.getByRole('heading', { name: 'Le code' })).toBeVisible();
  expect(page.url()).not.toContain(phone);
  const code = codeRecu(phone);
  await taper(page, code === '0000' ? '1111' : '0000');
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page.getByText('Ce code n\'est pas bon')).toBeVisible();
  await taper(page, code);
  await page.getByRole('button', { name: 'Valider' }).click();

  await expect(page.getByRole('heading', { name: 'Salaam' })).toBeVisible();
  const session = (await context.cookies()).find((c) => c.name === 'xew_session');
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax' });

  // Sans clé Google, comme ici, l'agent vocal dit qu'il est fermé au lieu de rester muet.
  await page.getByRole('link', { name: /Appuie et parle/ }).click();
  await expect(page.getByText('Naka nga def')).toBeVisible();
  await page.getByRole('button', { name: 'Clavier' }).click();
  await expect(page.getByText('L\'agent vocal n\'est pas encore ouvert')).toBeVisible();
  await page.getByRole('link', { name: 'Retour' }).click();

  await page.getByRole('link', { name: 'Événements', exact: true }).click();
  await expect(page.getByText('Aucun événement pour l’instant.')).toBeVisible();
  await page.getByRole('link', { name: 'Profil', exact: true }).click();
  await expect(page.getByText('Wolof')).toBeVisible();

  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await page.waitForURL('**/langue');
  // L'ancien jeton ne vaut plus rien, même remis à la main.
  await context.addCookies([session!]);
  await page.goto('/accueil');
  await page.waitForURL('**/langue');
  expect(erreurs).toEqual([]);
});

test('les écrans privés renvoient à la connexion', async ({ page }) => {
  for (const ecran of ['/accueil', '/evenements', '/profil', '/creer']) {
    await page.goto(ecran);
    await expect(page).toHaveURL(/\/langue$/);
  }
});
