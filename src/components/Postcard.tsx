import { buildPostcard, postcardText, type PostcardStop } from '../lib/postcard';

interface PostcardProps {
  id: string;
  stops: readonly PostcardStop[];
  onAnnounce: (message: string) => void;
}

export default function Postcard({ id, stops, onAnnounce }: PostcardProps) {
  const postcard = buildPostcard(stops);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(postcardText(postcard));
      onAnnounce('Postcard copied.');
    } catch {
      onAnnounce("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <section id={id} className="postcard" aria-labelledby={`${id}-heading`}>
      <div className="postcard__text">
        <h3 id={`${id}-heading`} className="postcard__heading">
          {postcard.heading}
        </h3>
        <p>{postcard.route}</p>
        {/* Decorative: the route line above already names every stop. */}
        <p className="postcard__emojis" aria-hidden="true">
          {postcard.emojis}
        </p>
        <p>{postcard.signOff}</p>
      </div>
      <button type="button" className="button" onClick={handleCopy}>
        Copy postcard
      </button>
    </section>
  );
}
