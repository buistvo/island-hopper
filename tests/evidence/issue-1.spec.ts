import { expect, test } from './fixtures';

// Walkthrough for issue #1, Trip postcard. Records evidence; the real tests are in
// tests/unit/postcard.test.ts, tests/component/Postcard.test.tsx and tests/e2e/postcard.spec.ts.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await shot('1-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = page.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('1-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the example postcard, line by line');
  await highlight(postcard);
  await shot('2-example-postcard');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Add Larnaca to My Trip' }).click();
  await expect(postcard.getByText('4 stops, 0 regrets.')).toBeVisible();
  await caption('Criterion 3: reorder and add, and the postcard follows straight away');
  await highlight(postcard);
  await shot('3-postcard-updates');

  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard, and the status says Postcard copied.');
  await highlight(page.getByRole('status'));
  await shot('4-postcard-copied');

  for (const name of ['Limassol', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await expect(postcard.getByText('6 stops, 0 regrets.')).toBeVisible();
  await caption('Edge case: all six stops; the long route wraps');
  await highlight(postcard);
  await shot('edge-six-stops');

  await page.reload();
  await expect(trip.getByText('6 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');
});

test('open and copy the postcard with the keyboard only', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Paphos to My Trip' }).click();

  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).focus();
  await page.keyboard.press('Tab');
  const write = page.getByRole('button', { name: 'Write my postcard' });
  await expect(write).toBeFocused();
  await caption('Criterion 6: Tab reaches Write my postcard, with a visible focus ring');
  await highlight(write);
  await shot('6-keyboard-focus-write');

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 6: Enter opens it, Tab and Enter copy it; one stop reads 1 stop, 0 regrets.');
  await highlight(page.getByRole('region', { name: 'Greetings from Cyprus!' }));
  await shot('6-keyboard-copied');
});
