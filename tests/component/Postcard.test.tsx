import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

function setup(savedTrip?: string[]) {
  if (savedTrip) localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(savedTrip));
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return within(tripRegion()).getByRole('region', { name: 'Greetings from Cyprus!' });
}

/** The postcard's lines as shown, in order: heading, route, emojis, sign-off. */
function postcardLines() {
  return Array.from(postcard().querySelectorAll('h3, p')).map((element) => element.textContent);
}

/** Replaces navigator.clipboard (user-event installs its own stub) with a controllable mock. */
function mockClipboard(writeText: (text: string) => Promise<void>) {
  const mock = vi.fn(writeText);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: mock }, configurable: true });
  return mock;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has stops', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('shows the example postcard line by line', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);

    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLines()).toEqual(EXAMPLE.split('\n'));
    expect(within(postcard()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();
  });

  it('hides the emoji line from screen readers as decoration', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()).getByText('🏙️⛰️🏛️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the singular sign-off for one stop', async () => {
    const { user } = setup(['larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Larnaca', '🦩', '1 stop, 0 regrets.']);
  });

  it('updates straight away when stops are added, removed or reordered', async () => {
    const { user } = setup(['nicosia', 'troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()).toEqual(EXAMPLE.split('\n'));

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Paphos → Troodos',
      '🏙️🏛️⛰️',
      '3 stops, 0 regrets.',
    ]);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the trip becomes empty', async () => {
    const { user } = setup(['nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcard()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    // It stays closed when a stop is added again.
    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('closes when the trip is reset', async () => {
    const { user } = setup(['nicosia', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard and announces it', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    const writeText = mockClipboard(() => Promise.resolve());
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(within(postcard()).getByRole('button', { name: 'Copy postcard' }));

    expect(writeText).toHaveBeenCalledExactlyOnceWith(EXAMPLE);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.'));
  });

  it('announces again when copied twice', async () => {
    const { user } = setup(['nicosia']);
    const writeText = mockClipboard(() => Promise.resolve());
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    const status = screen.getByRole('status');
    const announcements: string[] = [];
    const observer = new MutationObserver(() => announcements.push(status.textContent ?? ''));
    observer.observe(status, { childList: true, characterData: true, subtree: true });

    const copy = within(postcard()).getByRole('button', { name: 'Copy postcard' });
    await user.click(copy);
    await waitFor(() => expect(status).toHaveTextContent('Postcard copied.'));
    await user.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(announcements.filter((text) => text === 'Postcard copied.')).toHaveLength(2));
    observer.disconnect();

    // Between the two copies the live region was emptied, so the second message is a fresh change.
    const second = announcements.lastIndexOf('Postcard copied.');
    expect(announcements.slice(0, second)).toContain('');
    expect(status).toHaveTextContent('Postcard copied.');
  });

  it('says how to copy by hand when copying fails', async () => {
    const { user } = setup(['nicosia']);
    mockClipboard(() => Promise.reject(new Error('Permission denied')));
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(within(postcard()).getByRole('button', { name: 'Copy postcard' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself."),
    );
  });

  it('does not save the postcard', async () => {
    const { user } = setup(['nicosia']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['nicosia']);
  });
});
