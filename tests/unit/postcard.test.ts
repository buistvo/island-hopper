import { describe, expect, it } from 'vitest';
import { findDestination } from '../../src/data/destinations';
import { postcardText, writePostcard, type PostcardStop } from '../../src/lib/postcard';

function stops(...ids: string[]): PostcardStop[] {
  return ids.map((id) => {
    const destination = findDestination(id);
    if (!destination) throw new Error(`Unknown destination ${id}`);
    return destination;
  });
}

describe('writePostcard', () => {
  it('writes the example postcard for Nicosia, Troodos and Paphos', () => {
    expect(writePostcard(stops('nicosia', 'troodos', 'paphos'))).toEqual({
      heading: 'Greetings from Cyprus!',
      route: 'Nicosia → Troodos → Paphos',
      emojis: '🏙️⛰️🏛️',
      signOff: '3 stops, 0 regrets.',
    });
  });

  it('uses the singular sign-off for one stop', () => {
    const postcard = writePostcard(stops('limassol'));
    expect(postcard.route).toBe('Limassol');
    expect(postcard.emojis).toBe('⛵');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });

  it('follows trip order', () => {
    expect(writePostcard(stops('paphos', 'nicosia')).route).toBe('Paphos → Nicosia');
    expect(writePostcard(stops('paphos', 'nicosia')).emojis).toBe('🏛️🏙️');
  });
});

describe('postcardText', () => {
  it('puts each part on its own line, exactly as in the example', () => {
    expect(postcardText(writePostcard(stops('nicosia', 'troodos', 'paphos')))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });
});
