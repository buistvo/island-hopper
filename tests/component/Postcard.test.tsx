import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

async function setup(names: string[] = []) {
  // userEvent.setup() also gives jsdom a working navigator.clipboard.
  const user = userEvent.setup();
  const view = render(<App />);
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
  return { user, ...view };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function writeButton() {
  return within(tripRegion()).getByRole('button', { name: 'Write my postcard' });
}

function postcard() {
  return screen.queryByRole('region', { name: 'Greetings from Cyprus!' });
}

/** The postcard's lines of text, top to bottom, as rendered. */
function postcardLines() {
  const text = postcard()?.querySelector('.postcard__text');
  return Array.from(text?.children ?? []).map((line) => line.textContent);
}

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has a stop (criterion 1)', async () => {
    const { user } = await setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(writeButton()).toBeInTheDocument();
    expect(postcard()).not.toBeInTheDocument();
  });

  it('shows the example postcard for Nicosia, Troodos, Paphos (criterion 2)', async () => {
    const { user } = await setup(['Nicosia', 'Troodos', 'Paphos']);

    await user.click(writeButton());

    expect(postcardLines()).toEqual(EXAMPLE);
    expect(writeButton()).toHaveAttribute('aria-expanded', 'true');
  });

  it('signs off a one-stop trip in the singular (criterion 2)', async () => {
    const { user } = await setup(['Larnaca']);
    await user.click(writeButton());
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Larnaca', '🦩', '1 stop, 0 regrets.']);
  });

  it('updates straight away when stops are added, removed or reordered (criterion 3)', async () => {
    const { user } = await setup(['Nicosia', 'Troodos']);
    await user.click(writeButton());
    expect(postcardLines().slice(1)).toEqual(['Nicosia → Troodos', '🏙️⛰️', '2 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()).toEqual(EXAMPLE);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines().slice(1)).toEqual(['Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines().slice(1)).toEqual(['Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the last stop is removed, and stays closed afterwards (criterion 3)', async () => {
    const { user } = await setup(['Paphos']);
    await user.click(writeButton());
    expect(postcard()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Limassol to My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(writeButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when the trip is reset (criterion 3)', async () => {
    const { user } = await setup(['Paphos', 'Limassol']);
    await user.click(writeButton());

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(postcard()).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it (criterion 4)', async () => {
    const { user } = await setup(['Nicosia', 'Troodos', 'Paphos']);
    await user.click(writeButton());

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await navigator.clipboard.readText()).toBe(EXAMPLE.join('\n'));
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('announces Postcard copied again on a second press (edge case)', async () => {
    const { user } = await setup(['Paphos']);
    await user.click(writeButton());

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    const first = screen.getByText('Postcard copied.');
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    const second = screen.getByText('Postcard copied.');

    // The message is a new node inside the live region, which is what makes it announced again.
    expect(second).not.toBe(first);
    expect(first).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toContainElement(second);
  });

  it('tells the user what to do when copying fails (criterion 4)', async () => {
    const { user } = await setup(['Paphos']);
    await user.click(writeButton());
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('is not saved between visits, but the trip is (criterion 5)', async () => {
    const { user, unmount } = await setup(['Nicosia', 'Paphos']);
    await user.click(writeButton());
    expect(postcard()).toBeInTheDocument();
    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);

    unmount();
    render(<App />);

    expect(postcard()).not.toBeInTheDocument();
    expect(within(tripRegion()).getByText('2 stops')).toBeInTheDocument();
    expect(writeButton()).toBeInTheDocument();
  });

  it('can be opened and copied with the keyboard, and has a heading (criterion 6)', async () => {
    const { user } = await setup(['Nicosia', 'Paphos']);

    writeButton().focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toBeInTheDocument();
    expect(writeButton()).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy postcard' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });
});
