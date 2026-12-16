import { expect, test, type Page } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty.

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';
const ALL_SIX = ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa'];

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

function trip(page: Page) {
  return page.getByRole('region', { name: 'My Trip' });
}

function postcard(page: Page) {
  return trip(page).getByRole('region', { name: 'Greetings from Cyprus!' });
}

/** Reads the system clipboard. Windows stores line breaks as CRLF, so they are normalised to LF. */
async function clipboardText(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replace(/\r\n/g, '\n');
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test('copies the postcard to the real clipboard', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  await trip(page).getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toBeVisible();
  await expect(postcard(page)).toContainText('Nicosia → Troodos → Paphos');
  await expect(postcard(page)).toContainText('3 stops, 0 regrets.');

  await postcard(page).getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE);
});

test('the postcard is closed after a reload but the trip remains', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos']);
  await trip(page).getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(trip(page).getByText('2 stops')).toBeVisible();
  await expect(trip(page).getByRole('listitem')).toHaveCount(2);
  await expect(trip(page).getByRole('button', { name: 'Write my postcard' })).toBeVisible();
  await expect(postcard(page)).toHaveCount(0);
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  // Write my postcard comes straight after the last stop's controls in the Tab order.
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  const heading = postcard(page).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' });
  await expect(heading).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(postcard(page).getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE);
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('six stops fit and the postcard can be opened and copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ALL_SIX);

    const write = trip(page).getByRole('button', { name: 'Write my postcard' });
    await write.scrollIntoViewIfNeeded();
    await expect(write).toBeInViewport();
    await write.click();

    await expect(postcard(page)).toContainText(ALL_SIX.join(' → '));
    await expect(postcard(page)).toContainText('6 stops, 0 regrets.');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);
    const box = await postcard(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);

    const copy = postcard(page).getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await clipboardText(page)).toBe(
      `Greetings from Cyprus!\n${ALL_SIX.join(' → ')}\n🏙️🦩⛵🏛️⛰️🏖️\n6 stops, 0 regrets.`,
    );
  });
});
