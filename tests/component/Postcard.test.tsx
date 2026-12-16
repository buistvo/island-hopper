import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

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

/** The postcard's lines as shown, in order (heading, route, emojis, sign-off). */
function postcardLinesShown() {
  return Array.from(postcard().querySelectorAll('h3, p')).map((element) => element.textContent);
}

async function addStops(user: ReturnType<typeof userEvent.setup>, ...names: string[]) {
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
}

/** Replaces the clipboard with a mock; userEvent.setup() installs its own, so call this after setup(). */
function mockClipboard(writeText: (text: string) => Promise<void>) {
  const spy = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: spy }, configurable: true });
  return spy;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Trip postcard', () => {
  it('shows Write my postcard only when the trip has stops', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await addStops(user, 'Paphos');
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('writes the example postcard line by line and moves focus to its heading', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Troodos', 'Paphos');

    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLinesShown()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
    const heading = within(tripRegion()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' });
    expect(heading).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();
  });

  it('hides the emoji line from screen readers as decoration', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()).getByText('🏙️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the singular sign-off for a one-stop trip', async () => {
    const { user } = setup();
    await addStops(user, 'Larnaca');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()).getByText('1 stop, 0 regrets.')).toBeInTheDocument();
  });

  it('updates straight away when stops are added, removed or reordered', async () => {
    const { user } = setup();
    await addStops(user, 'Nicosia', 'Troodos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await addStops(user, 'Paphos');
    expect(postcardLinesShown()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(within(postcard()).getByText('Nicosia → Paphos → Troodos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLinesShown()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the last stop is removed, and stays closed when a stop is added again', async () => {
    const { user } = setup();
    await addStops(user, 'Limassol');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Remove Limassol from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();

    await addStops(user, 'Limassol');
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('closes when the trip is reset', async () => {
    const { user } = setup();
    await addStops(user, 'Limassol', 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it', async () => {
    const { user } = setup();
    const writeText = mockClipboard(() => Promise.resolve());
    await addStops(user, 'Nicosia', 'Troodos', 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(writeText).toHaveBeenCalledWith(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('announces the message again when Copy postcard is pressed twice', async () => {
    const { user } = setup();
    const statusAtCopy: string[] = [];
    mockClipboard(() => {
      statusAtCopy.push(screen.getByRole('status').textContent ?? '');
      return Promise.resolve();
    });
    await addStops(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    // The live region is emptied before each copy, so the second message is a fresh announcement.
    expect(statusAtCopy).toEqual(['', '']);
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('explains what to do when copying fails', async () => {
    const { user } = setup();
    mockClipboard(() => Promise.reject(new Error('Denied')));
    await addStops(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await screen.findByText("Couldn't copy. Select the text and copy it yourself.")).toBeInTheDocument();
  });

  it('explains what to do when there is no clipboard API', async () => {
    const { user } = setup();
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    await addStops(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('does not save the postcard, only the trip', async () => {
    const { user } = setup();
    await addStops(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(Object.keys(window.localStorage)).toEqual([TRIP_STORAGE_KEY]);
    expect(JSON.parse(window.localStorage.getItem(TRIP_STORAGE_KEY)!)).toEqual(['paphos']);
  });
});
