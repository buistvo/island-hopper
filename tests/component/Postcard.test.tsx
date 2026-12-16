import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return screen.getByRole('region', { name: 'Greetings from Cyprus!' });
}

/** The postcard's four lines, as shown. */
function postcardLines() {
  return Array.from(postcard().querySelectorAll('h3, p')).map((element) => element.textContent);
}

async function addStops(user: ReturnType<typeof userEvent.setup>, ...names: string[]) {
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
}

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has a stop (criterion 1)', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await addStops(user, 'Paphos');
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('shows exactly the example postcard, with a heading (criterion 2)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Troodos', 'Paphos');

    const write = screen.getByRole('button', { name: 'Write my postcard' });
    expect(write).toHaveAttribute('aria-expanded', 'false');
    await user.click(write);

    expect(write).toHaveAttribute('aria-expanded', 'true');
    expect(within(tripRegion()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();
    expect(postcardLines()).toEqual(EXAMPLE);
  });

  it('uses the singular sign-off for a one-stop trip (criterion 2)', async () => {
    const { user } = setup();
    await addStops(user, 'Larnaca');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Larnaca', '🦩', '1 stop, 0 regrets.']);
  });

  it('updates straight away when stops are added, removed or reordered (criterion 3)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Troodos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcardLines()[1]).toBe('Nicosia → Troodos');

    await addStops(user, 'Paphos');
    expect(postcardLines()).toEqual(EXAMPLE);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the trip becomes empty and stays closed when a stop is added again (criterion 3)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcard()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();

    await addStops(user, 'Nicosia');
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when the trip is reset (criterion 3)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it, again on a second press (criterion 4)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Troodos', 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    const status = screen.getByRole('status');
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(await navigator.clipboard.readText()).toBe(EXAMPLE.join('\n'));
    expect(status).toHaveTextContent('Postcard copied.');

    const firstMessage = status.firstElementChild;
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(status).toHaveTextContent('Postcard copied.');
    // A fresh node, so screen readers announce the repeated message.
    expect(status.firstElementChild).not.toBe(firstMessage);
  });

  it('says how to copy by hand when copying fails (criterion 4)', async () => {
    const { user } = setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    await addStops(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('starts closed on a new visit, with the trip still there, and saves nothing (criterion 5)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    const saved = { ...window.localStorage };
    expect(Object.keys(saved)).toEqual([TRIP_STORAGE_KEY]);
    expect(JSON.parse(saved[TRIP_STORAGE_KEY]!)).toEqual(['nicosia', 'paphos']);

    // A new visit: unmount the app and mount it again from storage.
    cleanup();
    render(<App />);
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Paphos from My Trip' })).toBeInTheDocument();
  });

  it('can be reached, opened, copied and closed with the keyboard (criterion 6)', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia');

    screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }).focus();
    await user.tab();
    const write = screen.getByRole('button', { name: 'Write my postcard' });
    expect(write).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy postcard' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');

    await user.tab();
    expect(screen.getByRole('button', { name: 'Close postcard' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(write).toHaveFocus();
  });
});
