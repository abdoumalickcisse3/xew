import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const publier = (religion: string) => execFileSync('../scripts/create-sample-event.sh', [religion], { encoding: 'utf8' }).trim();
const ouvrir = async (page: Page, religion: string) => {
  await page.goto(publier(religion));
  await page.getByRole('button', { name: /Ouvrir l’invitation de Khady & Ibrahima/ }).click();
  await expect(page.locator('.intro')).toBeHidden({ timeout: 6000 });
};

test('un invité ouvre l’invitation et répond', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && erreurs.push(`${r.status()} ${r.url()}`));
  await ouvrir(page, 'MUSLIM');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khady & Ibrahima');
  await expect(page.getByText('Sourate Ar-Rûm')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Google Maps' })).toHaveAttribute('href', /daddr=14\.7215,-17\.4634/);
  await expect(page.getByRole('link', { name: 'Yango' })).toHaveAttribute('href', /end-lon=-17\.4634&end-lat=14\.7215/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);

  await page.getByLabel('Votre nom').fill('Awa Diop');
  await page.getByLabel('Nombre de personnes').selectOption('3');
  await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
  await expect(page.getByText('Merci Awa Diop, votre présence est notée !')).toBeVisible();
  await page.locator('#henne').scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(erreurs).toEqual([]);
});

test('les raccourcis mènent au lieu et l’adresse se copie', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await ouvrir(page, 'MUSLIM');
  await expect(page.locator('.quick')).toHaveClass(/hero/);
  await page.locator('#histoire').evaluate((e) => e.scrollIntoView());
  await page.getByRole('link', { name: 'Voir le lieu' }).click();
  await expect(page.locator('.quick')).toHaveClass(/hide/);
  await page.getByRole('button', { name: 'Copier l’adresse' }).click();
  await expect(page.getByText('Adresse copiée')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Sacré-Cœur, Dakar · en face de la pharmacie · https://www.google.com/maps');
});

test('un mariage chrétien a son propre verset', async ({ page }) => {
  await ouvrir(page, 'CHRISTIAN');
  await expect(page.getByText('Matthieu 19:6')).toBeVisible();
  await expect(page.getByText('Sourate')).toHaveCount(0);
  await expect(page.locator('.bism')).toHaveCount(0);
});

test('une adresse inconnue l’explique', async ({ page }) => {
  expect((await page.goto('/i/inconnue-abcd2345'))?.status()).toBe(404);
  await expect(page.getByRole('heading')).toHaveText('Cette invitation n’existe pas');
});
