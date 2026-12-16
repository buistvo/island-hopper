import type { Ref } from 'react';
import { flushSync } from 'react-dom';
import { postcardText, writePostcard, type PostcardStop } from '../lib/postcard';

interface PostcardProps {
  stops: readonly PostcardStop[];
  headingRef?: Ref<HTMLHeadingElement>;
  onAnnounce: (message: string) => void;
}

export const COPIED_MESSAGE = 'Postcard copied.';
export const COPY_FAILED_MESSAGE = "Couldn't copy. Select the text and copy it yourself.";

export default function Postcard({ stops, headingRef, onAnnounce }: PostcardProps) {
  const postcard = writePostcard(stops);

  const handleCopy = async () => {
    // Empty the live region first, so copying twice announces the message again.
    flushSync(() => onAnnounce(''));
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(postcardText(postcard));
      onAnnounce(COPIED_MESSAGE);
    } catch {
      onAnnounce(COPY_FAILED_MESSAGE);
    }
  };

  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" className="postcard__heading" ref={headingRef} tabIndex={-1}>
        {postcard.heading}
      </h3>
      <p className="postcard__route">{postcard.route}</p>
      {/* Decoration: the route above already names every stop. */}
      <p className="postcard__emojis" aria-hidden="true">
        {postcard.emojis}
      </p>
      <p className="postcard__sign-off">{postcard.signOff}</p>
      <button type="button" className="button postcard__copy" onClick={handleCopy}>
        Copy postcard
      </button>
    </section>
  );
}
