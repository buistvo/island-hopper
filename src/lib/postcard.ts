import type { Destination } from '../data/destinations';

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

export interface PostcardContent {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** Builds the postcard for a trip, given its destinations in trip order. */
export function buildPostcard(stops: readonly Destination[]): PostcardContent {
  const count = stops.length;
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${count} ${count === 1 ? 'stop' : 'stops'}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText(postcard: PostcardContent): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
