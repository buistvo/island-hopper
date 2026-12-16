import { useEffect, useRef } from 'react';
import type { PostcardContent } from '../lib/postcard';

interface PostcardProps {
  postcard: PostcardContent;
  onCopy: () => void;
  onClose: () => void;
}

export default function Postcard({ postcard, onCopy, onClose }: PostcardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the postcard when it opens, so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section id="postcard" className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" ref={headingRef} tabIndex={-1} className="postcard__heading">
        {postcard.heading}
      </h3>
      <p className="postcard__route">{postcard.route}</p>
      {/* Decorative: the route line above already names every stop. */}
      <p className="postcard__emojis" aria-hidden="true">
        {postcard.emojis}
      </p>
      <p className="postcard__signoff">{postcard.signOff}</p>
      <div className="postcard__actions">
        <button type="button" className="button button--primary" onClick={onCopy}>
          Copy postcard
        </button>
        <button type="button" className="button" onClick={onClose}>
          Close postcard
        </button>
      </div>
    </section>
  );
}
