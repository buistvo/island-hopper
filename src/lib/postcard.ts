import type { Destination } from '../data/destinations';
import { formatStopCount } from './trip';

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

export interface PostcardLines {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** Builds the postcard for the stops of a trip, in trip order. */
export function postcardLines(stops: readonly Destination[]): PostcardLines {
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function formatPostcard(lines: PostcardLines): string {
  return [lines.heading, lines.route, lines.emojis, lines.signOff].join('\n');
}
