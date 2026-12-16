import { expect, test } from './fixtures';

// Runtime evidence for issue #1, Trip postcard. Not a test: assertions here only wait for the right moment.
// Run: npm run evidence -- tests/evidence/issue-1.spec.ts

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: empty trip, no Write my postcard button');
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
  await expect(postcard).toBeVisible();
  await caption('Criteria 2 and 6: the example postcard, opened with the keyboard, focus on its heading');
  await highlight(postcard);
  await shot('2-example-postcard');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criteria 4 and 6: Copy postcard pressed with the keyboard, status says Postcard copied.');
  await highlight(page.getByRole('status'));
  await shot('4-postcard-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await page.getByRole('button', { name: 'Add Larnaca to My Trip' }).click();
  await expect(postcard).toContainText('Paphos → Troodos → Larnaca');
  await caption('Criterion 3: after reorder, remove and add, the postcard updates straight away');
  await highlight(postcard);
  await shot('3-postcard-updates');

  await page.reload();
  await expect(trip.getByText('3 stops')).toBeVisible();
  await caption('Criterion 5: after a reload, the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');

  for (const name of ['Paphos', 'Troodos', 'Larnaca']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard).toContainText('6 stops, 0 regrets.');
  await caption('Edge case: all six stops; the route wraps instead of overflowing');
  await highlight(postcard);
  await shot('6-six-stops');

  await page.getByRole('button', { name: 'Reset trip' }).click();
  await page.getByRole('button', { name: 'Yes, reset trip' }).click();
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 3: when the trip becomes empty, the postcard closes');
  await highlight(trip);
  await shot('3-empty-trip-closes-postcard');
});
