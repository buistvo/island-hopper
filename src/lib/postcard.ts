import { formatStopCount } from './trip';

/** What a postcard needs from each stop, in trip order. */
export interface PostcardStop {
  name: string;
  emoji: string;
}

/** A postcard derived from the trip. It has no stored state of its own. */
export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

export function writePostcard(stops: readonly PostcardStop[]): Postcard {
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one part per line, ready for the clipboard. */
export function postcardText(postcard: Postcard): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
