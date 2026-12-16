import type { Ref } from 'react';
import type { PostcardLines } from '../lib/postcard';

interface PostcardProps {
  lines: PostcardLines;
  headingRef: Ref<HTMLHeadingElement>;
  onCopy: () => void;
}

export default function Postcard({ lines, headingRef, onCopy }: PostcardProps) {
  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" className="postcard__heading" ref={headingRef} tabIndex={-1}>
        {lines.heading}
      </h3>
      <p className="postcard__route">{lines.route}</p>
      {/* Decorative: the route line already names every stop. The copied text keeps the emojis. */}
      <p className="postcard__emojis" aria-hidden="true">
        {lines.emojis}
      </p>
      <p className="postcard__sign-off">{lines.signOff}</p>
      <button type="button" className="button postcard__copy" onClick={onCopy}>
        Copy postcard
      </button>
    </section>
  );
}
