import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const ouvrir = async (page: Page, religion: string) => {
  await page.goto(execFileSync('../scripts/create-sample-event.sh', [religion, 'PORTES_BORDEAUX'], { encoding: 'utf8' }).trim());
  await page.getByRole('button', { name: /Ouvrir l’invitation de Khady & Ibrahima/ }).click();
  await expect(page.locator('.doors')).toBeHidden({ timeout: 6000 });
};

test('les portes s’ouvrent, la date se gratte et l’invité répond', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && erreurs.push(`${r.status()} ${r.url()}`));
  await ouvrir(page, 'MUSLIM');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khady & Ibrahima');
  // Sans photo, les initiales prennent sa place.
  await expect(page.locator('.hero .monogram')).toHaveText('K&I');

  await expect(page.locator('.after')).toBeHidden();
  await page.locator('.tiles').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('.mihrab')).toHaveClass(/on/);
  for (const pastille of await page.locator('.tile').all()) {
    const { x, y, width, height } = (await pastille.boundingBox())!;
    await page.mouse.move(x + width / 2, y + 12);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(x + (i % 2 ? width - 8 : 8), y + 12 + (i * (height - 24)) / 10, { steps: 6 });
    await page.mouse.up();
    await expect(pastille).toHaveClass(/clear/);
  }
  await expect(page.getByRole('link', { name: 'Ajouter à mon agenda' })).toBeVisible();

  await expect(page.locator('#programme li')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Yango' })).toHaveAttribute('href', /end-lon=-17\.4634&end-lat=14\.7215/);
  await page.getByLabel('Votre nom').fill('Awa Diop');
  await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
  await expect(page.getByText('Merci Awa Diop, votre présence est notée !')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
  expect(erreurs).toEqual([]);
});

test('sans gratter, un bouton montre la date', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page, 'CHRISTIAN');
  await expect(page.getByText('Matthieu 19:6')).toBeVisible();
  await expect(page.getByAltText('Bismillah')).toHaveCount(0);
  await page.getByRole('button', { name: 'Voir la date' }).click();
  await expect(page.locator('.full')).toBeVisible();
});
