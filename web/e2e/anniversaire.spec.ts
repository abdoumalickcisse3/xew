import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page, ...args: string[]) => {
  await page.goto(execFileSync('../scripts/create-sample-event.sh', args, { encoding: 'utf8' }).trim());
  await page.getByRole('button', { name: /Ouvrir l’invitation : .*vous invite/ }).click();
  await expect(page.locator('.gift')).toBeHidden({ timeout: 9000 });
};

const MODELS = [
  { style: 'GATEAU_BOUGIES', title: 'Awa', reply: 'Touchez la part de gâteau pour répondre' },
  { style: 'UNE_JOURNAL', title: /Awa a 40.ans, ça se fête/, reply: 'Touchez la machine à écrire pour répondre' },
  { style: 'PHOTOS_VIE', title: 'Awa', reply: 'Touchez la pile de photos pour répondre' },
  { style: 'MAILLOT_NUMERO', title: 'MODOU', reply: 'Touchez le sifflet pour répondre', child: true },
  { style: 'ROBE_TULLE', title: 'Modou', reply: 'Touchez les ballerines pour répondre', child: true },
];
for (const { style, title, reply, child } of MODELS) {
  test(`${style} s’ouvre, l’objet découvre la date et l’invité répond`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://localhost') && errors.push(`${r.status()} ${r.url()}`));
    await open(page, 'OTHER', style);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('#verset'), 'pas de verset à un anniversaire').toHaveCount(0);

    await expect(page.locator('.after')).toBeHidden();
    await page.getByRole('button', { name: 'Voir la date' }).click();
    await expect(page.getByRole('link', { name: 'Ajouter à mon agenda' })).toBeVisible();
    await expect(page.locator('#programme li')).toHaveCount(child ? 3 : 2);
    if (child) await expect(page.locator('#infos')).toContainText('venir les chercher à 18 h 30');

    await page.getByRole('button', { name: reply }).click();
    await page.getByLabel('Votre nom').fill('Fatou Sarr');
    if (child) {
      await page.getByLabel('Nombre d’enfants').selectOption('2');
      await page.getByLabel('Une allergie ?').fill('Arachide');
      await page.getByLabel('Je ne pourrai pas').check();
      await expect(page.getByLabel('Nombre d’enfants')).toBeHidden();
      await page.getByLabel('Je serai là').check();
    } else await expect(page.getByLabel('Nombre de personnes')).toBeVisible();
    await page.getByRole('button', { name: 'Envoyer ma réponse' }).click();
    await expect(page.getByText('Merci Fatou Sarr, votre présence est notée !')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse de l’écran').toBe(true);
    expect(errors).toEqual([]);
  });
}

test('une surprise sans animation : le secret est dit, l’âge caché ne l’est pas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'OTHER', 'UNE_JOURNAL', 'surprise');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chut, Awa ne sait rien');
  await expect(page.locator('.scene video'), 'le journal est déplié').toHaveCSS('opacity', '0');
  await expect(page.locator('#infos')).toContainText('Tout le monde caché à 19 h 30');
  expect(await page.content()).not.toMatch(/40.ans/);
});
