import { expect, test, type Page } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty.
test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

/** Reads the system clipboard. Windows stores line breaks as \r\n, so normalise them to \n. */
async function readClipboard(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replace(/\r\n/g, '\n');
}

function trip(page: Page) {
  return page.getByRole('region', { name: 'My Trip' });
}

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function addStops(page: Page, ...names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test('writes the postcard and copies it to the clipboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

  await addStops(page, 'Nicosia', 'Troodos', 'Paphos');
  await trip(page).getByRole('button', { name: 'Write my postcard' }).click();

  await expect(postcard(page).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toBeVisible();
  await expect(postcard(page)).toContainText('Nicosia → Troodos → Paphos');

  await postcard(page).getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await readClipboard(page)).toBe(EXAMPLE);
});

test('the postcard is closed after a reload and the trip is still there', async ({ page }) => {
  await page.goto('/');
  await addStops(page, 'Nicosia', 'Troodos');
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(trip(page).getByText('2 stops')).toBeVisible();
  await expect(trip(page).getByRole('listitem')).toHaveCount(2);
  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await addStops(page, 'Nicosia', 'Troodos', 'Paphos');

  await page.getByRole('button', { name: 'Reset trip' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await readClipboard(page)).toBe(EXAMPLE);
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard fits without horizontal scrolling and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, 'Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa');

    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page)).toContainText('6 stops, 0 regrets.');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    const copy = page.getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
