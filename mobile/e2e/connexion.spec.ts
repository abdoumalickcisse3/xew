import { execSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const LOGS = process.env.XEW_LOGS ?? 'docker logs xew-backend-1 2>&1';
const newPhone = () => `77${Math.floor(1_000_000 + Math.random() * 9_000_000)}`;
const codeFor = (phone: string) => {
  const code = execSync(LOGS, { encoding: 'utf8', maxBuffer: 1e8 }).match(new RegExp(`\\+221${phone} : (\\d{4})(?![\\s\\S]*\\+221${phone} : )`))?.[1];
  if (!code) throw new Error('Aucun code dans le journal du backend');
  return code;
};
// L'écran précédent reste dessous : on ne touche que ce qui se voit.
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true }).filter({ visible: true });
const press = async (page: Page, digits: string) => {
  for (const d of digits) await button(page, d).click();
};

test('une personne se connecte sans clavier, puis se déconnecte', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const phone = newPhone();

  await page.goto('/');
  await page.waitForURL('**/langue');
  const voice = page.waitForResponse(/wo-langue.*\.mp3$/);
  await button(page, 'Écouter en wolof').click();
  expect((await voice).ok()).toBe(true);
  await button(page, /^Wolof/).click();

  await expect(page.getByRole('heading', { name: 'Ton numéro' })).toBeVisible();
  await press(page, phone);
  await button(page, 'Recevoir le code').click();

  await expect(page.getByRole('heading', { name: 'Le code' })).toBeVisible();
  const code = codeFor(phone);
  await press(page, code === '0000' ? '1111' : '0000');
  await button(page, 'Valider').click();
  await expect(page.getByText("Ce code n'est pas bon")).toBeVisible();
  await press(page, code);
  await button(page, 'Valider').click();

  await expect(page.getByRole('heading', { name: 'Salaam' })).toBeVisible();

  // Sans clé Google, comme ici, l'agent vocal dit qu'il est fermé au lieu de rester muet.
  await button(page, /^Appuie et parle/).click();
  await expect(page.getByText('Naka nga def')).toBeVisible();
  await button(page, 'Clavier').click();
  await expect(page.getByText("L'agent vocal n'est pas encore ouvert")).toBeVisible();
  await button(page, 'Retour').click();

  await page.getByRole('tab', { name: 'Événements' }).click();
  await expect(page.getByText('Aucun événement pour l’instant.')).toBeVisible();
  await page.getByRole('tab', { name: 'Profil' }).click();
  await expect(button(page, 'Langue : Wolof')).toBeVisible();

  const token = await page.evaluate(() => sessionStorage.getItem('xew_token'));
  await button(page, 'Se déconnecter').click();
  await expect(button(page, /^Wolof/)).toBeVisible();
  // L'ancien jeton ne vaut plus rien, même remis à la main.
  await page.evaluate((t) => sessionStorage.setItem('xew_token', t!), token);
  await page.goto('/accueil');
  await expect(button(page, /^Wolof/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('les écrans privés renvoient à la connexion', async ({ page }) => {
  for (const screen of ['/accueil', '/evenements', '/profil', '/creer']) {
    await page.goto(screen);
    await expect(button(page, /^Wolof/)).toBeVisible();
  }
  await page.goto('/code');
  await expect(page.getByRole('heading', { name: 'Ton numéro' })).toBeVisible();
});
