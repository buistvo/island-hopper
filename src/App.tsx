import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import DestinationList from './components/DestinationList';
import Header from './components/Header';
import TripPanel from './components/TripPanel';
import { DESTINATIONS, findDestination } from './data/destinations';
import { formatPostcard, postcardLines } from './lib/postcard';
import { loadTrip, saveTrip } from './lib/storage';
import { addStop, moveStop, removeStop, type Direction, type Trip } from './lib/trip';

const KNOWN_IDS = DESTINATIONS.map((destination) => destination.id);

function nameOf(id: string): string {
  return findDestination(id)?.name ?? id;
}

export default function App() {
  const [trip, setTrip] = useState<Trip>(() => loadTrip(KNOWN_IDS));
  const [status, setStatus] = useState('');
  // Not saved: the postcard is derived from the trip and starts closed on every visit.
  const [postcardOpen, setPostcardOpen] = useState(false);

  useEffect(() => {
    saveTrip(trip);
  }, [trip]);

  const handleAdd = (id: string) => {
    if (trip.includes(id)) return;
    setTrip(addStop(trip, id));
    setStatus(`Added ${nameOf(id)} to My Trip.`);
  };

  const handleRemove = (id: string) => {
    const next = removeStop(trip, id);
    setTrip(next);
    if (next.length === 0) setPostcardOpen(false);
    setStatus(`Removed ${nameOf(id)} from My Trip.`);
  };

  const handleMove = (id: string, direction: Direction) => {
    const next = moveStop(trip, id, direction);
    if (next === trip) return;
    setTrip(next);
    setStatus(`Moved ${nameOf(id)} to stop ${next.indexOf(id) + 1} of ${next.length}.`);
  };

  const handleReset = () => {
    setTrip([]);
    setPostcardOpen(false);
    setStatus('Trip reset. All stops removed.');
  };

  const handleCopyPostcard = async () => {
    const stops = trip.map(findDestination).filter((stop) => stop !== undefined);
    const text = formatPostcard(postcardLines(stops));
    // Empty the live region first so pressing Copy again announces the message again.
    flushSync(() => setStatus(''));
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Postcard copied.');
    } catch {
      setStatus("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <>
      <a className="skip-link" href="#trip-heading">
        Skip to My Trip
      </a>
      <Header />
      <main className="layout">
        <DestinationList destinations={DESTINATIONS} trip={trip} onAdd={handleAdd} />
        <TripPanel
          trip={trip}
          status={status}
          onRemove={handleRemove}
          onMove={handleMove}
          onReset={handleReset}
          postcardOpen={postcardOpen}
          onWritePostcard={() => setPostcardOpen(true)}
          onCopyPostcard={() => void handleCopyPostcard()}
        />
      </main>
      <footer className="site-footer">
        <p>Island Hopper is a practice app. Your trip is saved only in this browser.</p>
      </footer>
    </>
  );
}
