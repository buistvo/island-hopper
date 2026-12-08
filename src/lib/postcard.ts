import { formatStopCount } from './trip';

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

/** What the postcard needs from each stop, in trip order. */
export interface PostcardStop {
  name: string;
  emoji: string;
}

export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** The postcard is derived from the trip's stops; it has no state of its own. */
export function buildPostcard(stops: readonly PostcardStop[]): Postcard {
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one part per line, as it is copied to the clipboard. */
export function postcardText(postcard: Postcard): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
