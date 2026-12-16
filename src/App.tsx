import { useEffect, useState } from 'react';
import DestinationList from './components/DestinationList';
import Header from './components/Header';
import TripPanel from './components/TripPanel';
import { DESTINATIONS, findDestination } from './data/destinations';
import { loadTrip, saveTrip } from './lib/storage';
import { addStop, moveStop, removeStop, type Direction, type Trip } from './lib/trip';

const KNOWN_IDS = DESTINATIONS.map((destination) => destination.id);

function nameOf(id: string): string {
  return findDestination(id)?.name ?? id;
}

export default function App() {
  const [trip, setTrip] = useState<Trip>(() => loadTrip(KNOWN_IDS));
  // The id changes with every message, so repeating the same message is announced again.
  const [status, setStatusState] = useState({ text: '', id: 0 });
  const setStatus = (text: string) => setStatusState((previous) => ({ text, id: previous.id + 1 }));

  useEffect(() => {
    saveTrip(trip);
  }, [trip]);

  const handleAdd = (id: string) => {
    if (trip.includes(id)) return;
    setTrip(addStop(trip, id));
    setStatus(`Added ${nameOf(id)} to My Trip.`);
  };

  const handleRemove = (id: string) => {
    setTrip(removeStop(trip, id));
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
    setStatus('Trip reset. All stops removed.');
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
          status={status.text}
          statusId={status.id}
          onStatus={setStatus}
          onRemove={handleRemove}
          onMove={handleMove}
          onReset={handleReset}
        />
      </main>
      <footer className="site-footer">
        <p>Island Hopper is a practice app. Your trip is saved only in this browser.</p>
      </footer>
    </>
  );
}
