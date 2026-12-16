import { expect, test } from './fixtures';

// Runtime evidence for #1 Trip postcard. Run: npm run evidence -- tests/evidence/issue-1.spec.ts
// Assertions here only wait for the right moment; the real tests are in tests/unit, tests/component and tests/e2e.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await shot('1-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = trip.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('1-button-appears');

  // Criterion 6: open it with the keyboard.
  await write.focus();
  await page.keyboard.press('Enter');
  const postcard = trip.getByRole('region', { name: 'Greetings from Cyprus!' });
  await expect(postcard.getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();
  await caption('Criteria 2 and 6: the example postcard, opened with the keyboard; focus on its heading');
  await highlight(postcard);
  await shot('2-example-postcard');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard).toContainText('Nicosia → Paphos → Troodos');
  await caption('Criterion 3: reordering updates the postcard straight away');
  await highlight(postcard);
  await shot('3-reordered');

  const copy = postcard.getByRole('button', { name: 'Copy postcard' });
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criteria 4 and 6: Copy postcard with the keyboard; the status says Postcard copied.');
  await highlight(page.getByRole('status'));
  await shot('4-copied');

  for (const name of ['Larnaca', 'Limassol', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await expect(postcard).toContainText('6 stops, 0 regrets.');
  await caption('Edge case: all six stops; the route wraps instead of overflowing');
  await highlight(postcard);
  await shot('edge-six-stops');

  await page.reload();
  await expect(trip.getByRole('listitem')).toHaveCount(6);
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');

  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Reset trip' }).click();
  await page.getByRole('button', { name: 'Yes, reset trip' }).click();
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 3: when the trip becomes empty, the postcard closes');
  await highlight(trip);
  await shot('3-empty-trip-closes');
});
