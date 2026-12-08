import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';
const ALL_SIX = ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa'];

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

// The app writes "\n" line breaks; the Windows clipboard hands them back as "\r\n".
async function clipboardText(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replace(/\r\n/g, '\n');
}

test.describe('with clipboard access', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('write the postcard, see it follow the trip, and copy it', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

    await addStops(page, ['Nicosia', 'Troodos']);
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeVisible();
    await expect(postcard(page)).toContainText('Nicosia → Troodos');
    await expect(postcard(page)).toContainText('2 stops, 0 regrets.');

    await addStops(page, ['Paphos']);
    await expect(postcard(page)).toContainText('Nicosia → Troodos → Paphos');

    await page.getByRole('button', { name: 'Copy postcard' }).click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await clipboardText(page)).toBe(EXAMPLE);

    await page.getByRole('button', { name: 'Move Paphos up' }).click();
    await expect(postcard(page)).toContainText('Nicosia → Paphos → Troodos');

    for (const name of ['Nicosia', 'Paphos', 'Troodos']) {
      await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
    }
    await expect(postcard(page)).toHaveCount(0);
  });

  test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Limassol to My Trip' }).focus();
    await page.keyboard.press('Enter');

    await page.getByRole('button', { name: 'Write my postcard' }).focus();
    await page.keyboard.press('Enter');
    await expect(postcard(page)).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await clipboardText(page)).toBe('Greetings from Cyprus!\nLimassol\n⛵\n1 stop, 0 regrets.');
  });

  test.describe('at 320 CSS pixels wide', () => {
    test.use({ viewport: { width: 320, height: 640 } });

    test('a six-stop postcard fits, wraps and can be copied', async ({ page }) => {
      await page.goto('/');
      await addStops(page, ALL_SIX);
      await page.getByRole('button', { name: 'Write my postcard' }).click();
      await expect(postcard(page)).toContainText(ALL_SIX.join(' → '));
      await expect(postcard(page)).toContainText('6 stops, 0 regrets.');

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(320);
      const box = await postcard(page).boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);

      const copy = page.getByRole('button', { name: 'Copy postcard' });
      await copy.scrollIntoViewIfNeeded();
      await expect(copy).toBeInViewport();
      await copy.click();
      await expect(page.getByRole('status')).toHaveText('Postcard copied.');
      expect(await clipboardText(page)).toContain(ALL_SIX.join(' → '));
    });
  });
});

test('says what to do when copying fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await page.goto('/');
  await addStops(page, ['Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();

  await page.getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test('after a reload the postcard is closed and the trip is still there', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Ayia Napa', 'Larnaca']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(page.getByRole('region', { name: 'My Trip' }).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
  await expect(postcard(page)).toHaveCount(0);
});
