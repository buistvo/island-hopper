import { describe, expect, it } from 'vitest';
import { DESTINATIONS, findDestination } from '../../src/data/destinations';
import { formatPostcard, postcardLines } from '../../src/lib/postcard';

function stops(...ids: string[]) {
  return ids.map((id) => findDestination(id)!);
}

describe('postcard', () => {
  it('writes the example postcard for Nicosia, Troodos and Paphos, line by line', () => {
    const text = formatPostcard(postcardLines(stops('nicosia', 'troodos', 'paphos')));
    expect(text.split('\n')).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
  });

  it('uses the singular sign-off for a one-stop trip', () => {
    const lines = postcardLines(stops('larnaca'));
    expect(lines.route).toBe('Larnaca');
    expect(lines.emojis).toBe('🦩');
    expect(lines.signOff).toBe('1 stop, 0 regrets.');
  });

  it('follows trip order', () => {
    expect(postcardLines(stops('paphos', 'nicosia')).route).toBe('Paphos → Nicosia');
  });

  it('covers all six destinations', () => {
    const lines = postcardLines(DESTINATIONS);
    expect(lines.route.split(' → ')).toHaveLength(6);
    expect(lines.signOff).toBe('6 stops, 0 regrets.');
  });
});
