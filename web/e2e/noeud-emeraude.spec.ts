import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const ouvrir = async (page: Page, religion: string) => {
  await page.goto(execFileSync('../scripts/create-sample-event.sh', [religion, 'NOEUD_EMERAUDE'], { encoding: 'utf8' }).trim());
  await page.getByRole('button', { name: /Ouvrir l’invitation de Khady & Ibrahima/ }).click();
  await expect(page.locator('.gift')).toBeHidden({ timeout: 9000 });
};

test('le nœud se défait, le ruban découvre la date et l’invité répond par le bijou', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && erreurs.push(`${r.status()} ${r.url()}`));
  await ouvrir(page, 'MUSLIM');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khady & Ibrahima');
  // Sans photo, les initiales prennent place dans le cadre.
  await expect(page.locator('.hero .view')).toHaveText('K&I');

  const ruban = page.locator('.cover');
  await ruban.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('.after')).toBeHidden();
  const { x, y, width, height } = (await ruban.boundingBox())!;
  await page.mouse.move(x + width * 0.3, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.8, y + height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('link', { name: 'Ajouter à mon agenda' })).toBeVisible();

  const moments = page.locator('#programme li');
  await expect(moments).toHaveCount(3);
  await moments.last().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(moments.first()).toHaveClass(/now/);
  await expect(page.getByRole('link', { name: 'Yango' })).toHaveAttribute('href', /end-lon=-17\.4634&end-lat=14\.7215/);

  await expect(page.getByLabel('Votre nom')).toBeHidden();
  await page.getByRole('button', { name: 'Touchez le bijou pour répondre' }).click();
  await page.getByLabel('Votre nom').fill('Awa Diop');
  await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
  await expect(page.getByText('Merci Awa Diop, votre présence est notée !')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  expect(erreurs).toEqual([]);
});

test('sans animation ni glissement, tout reste lisible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page, 'CHRISTIAN');
  await expect(page.getByText('Matthieu 19:6')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Bismillah' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Voir la date' }).click();
  await expect(page.locator('.full')).toBeVisible();
});
