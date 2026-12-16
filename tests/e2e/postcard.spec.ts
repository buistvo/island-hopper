import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function postcardLines(page: Page) {
  return postcard(page).locator('h3, p').allTextContents();
}

/** The clipboard text. Windows stores line breaks as CRLF, so normalise them. */
async function clipboardText(page: Page) {
  return (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
}

async function addStops(page: Page, ...names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write the postcard, see it follow the trip, and copy it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

  await addStops(page, 'Nicosia', 'Troodos', 'Paphos');
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page).getByRole('heading', { level: 3 })).toBeFocused();
  expect(await postcardLines(page)).toEqual(EXAMPLE);

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE.join('\n'));

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard(page).getByText('Nicosia → Paphos → Troodos')).toBeVisible();

  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await expect(postcard(page).getByText('2 stops, 0 regrets.')).toBeVisible();

  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).click();
  await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
  await expect(postcard(page)).toHaveCount(0);
});

test('after a reload the postcard is closed and the trip is still there', async ({ page }) => {
  await page.goto('/');
  await addStops(page, 'Larnaca', 'Limassol');
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Remove Larnaca from My Trip' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveAttribute('aria-expanded', 'false');
});

test('the postcard can be reached, opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await addStops(page, 'Paphos');

  // Tab from the last stop's Remove button, as a keyboard user would.
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(postcard(page).getByRole('heading', { level: 3 })).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toContain('1 stop, 0 regrets.');
});

test('a failed copy tells you to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.goto('/');
  await addStops(page, 'Nicosia');
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test('a six-stop postcard fits, wraps and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, 'Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa');
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page).getByText('6 stops, 0 regrets.')).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);
    const route = postcard(page).getByText(/^Nicosia → /);
    const box = await route.boundingBox();
    expect(box!.height).toBeGreaterThan(30); // wrapped onto more than one line

    await page.getByRole('button', { name: 'Copy postcard' }).click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
