import { expect, test } from './fixtures';

// Runtime evidence for issue #1 (Trip postcard). Run with:
//   npm run evidence -- tests/evidence/issue-1.spec.ts

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write and copy the trip postcard', async ({ page, shot, caption, highlight }) => {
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
  await shot('2-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the postcard for Nicosia, Troodos, Paphos');
  await highlight(postcard);
  await shot('3-postcard-open');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard).toContainText('Nicosia → Paphos → Troodos');
  await caption('Criterion 3: reordering updates the postcard straight away');
  await highlight(postcard);
  await shot('4-postcard-follows-reorder');

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard announces "Postcard copied."');
  await highlight(page.getByRole('status'));
  await shot('5-postcard-copied');

  for (const name of ['Larnaca', 'Limassol', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await expect(postcard).toContainText('6 stops, 0 regrets.');
  await caption('Edge case: all six stops fit; the route wraps');
  await highlight(postcard);
  await shot('6-six-stops');

  await page.reload();
  await expect(trip.getByText('6 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed, the trip remains');
  await highlight(trip);
  await shot('7-after-reload');
});
