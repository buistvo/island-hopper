import { describe, expect, it } from 'vitest';
import { DESTINATIONS, findDestination } from '../../src/data/destinations';
import { buildPostcard, postcardText } from '../../src/lib/postcard';

function stops(...ids: string[]) {
  return ids.map((id) => findDestination(id)!);
}

describe('buildPostcard', () => {
  it('matches the example postcard for Nicosia, Troodos and Paphos', () => {
    expect(postcardText(buildPostcard(stops('nicosia', 'troodos', 'paphos')))).toBe(
      ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'].join('\n'),
    );
  });

  it('uses the singular sign-off for one stop', () => {
    const postcard = buildPostcard(stops('larnaca'));
    expect(postcard.route).toBe('Larnaca');
    expect(postcard.emojis).toBe('🦩');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });

  it('follows the trip order', () => {
    const postcard = buildPostcard(stops('paphos', 'nicosia'));
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
  });

  it('includes all six destinations', () => {
    const postcard = buildPostcard(DESTINATIONS);
    expect(postcard.route.split(' → ')).toHaveLength(6);
    expect(postcard.signOff).toBe('6 stops, 0 regrets.');
  });
});
