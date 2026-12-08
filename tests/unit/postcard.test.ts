import { describe, expect, it } from 'vitest';
import { buildPostcard, postcardText } from '../../src/lib/postcard';

const NICOSIA = { name: 'Nicosia', emoji: '🏙️' };
const TROODOS = { name: 'Troodos', emoji: '⛰️' };
const PAPHOS = { name: 'Paphos', emoji: '🏛️' };

describe('buildPostcard', () => {
  it('lists stop names and emojis in trip order', () => {
    expect(buildPostcard([NICOSIA, TROODOS, PAPHOS])).toEqual({
      heading: 'Greetings from Cyprus!',
      route: 'Nicosia → Troodos → Paphos',
      emojis: '🏙️⛰️🏛️',
      signOff: '3 stops, 0 regrets.',
    });
  });

  it('follows a different order', () => {
    const postcard = buildPostcard([PAPHOS, NICOSIA]);
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
    expect(postcard.signOff).toBe('2 stops, 0 regrets.');
  });

  it('uses the singular sign-off and no arrow for one stop', () => {
    const postcard = buildPostcard([TROODOS]);
    expect(postcard.route).toBe('Troodos');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });
});

describe('postcardText', () => {
  it('matches the example in the spec, line by line', () => {
    expect(postcardText(buildPostcard([NICOSIA, TROODOS, PAPHOS]))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });
});
