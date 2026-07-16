import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { EventCard } from '../components/EventCard';
import { Input, Select } from '../components/ui/Input';
import { Search } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [avail, setAvail] = useState('');

  useEffect(() => { api.listEvents().then(r => setEvents(r.events)); }, []);

  const categories = useMemo(() => Array.from(new Set(events.map(e => e.category))), [events]);

  const filtered = events.filter(e => {
    if (q && !`${e.title} ${e.location} ${e.description}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (cat && e.category !== cat) return false;
    if (avail === 'open' && e.registered_count >= e.capacity) return false;
    if (avail === 'full' && e.registered_count < e.capacity) return false;
    return true;
  });

  return (
    <div className="container py-10">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">All events</h1>
        <p className="text-muted-foreground">Find something worth showing up for.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_200px_200px] mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by title, location…" className="pl-9" />
        </div>
        <Select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={avail} onChange={e => setAvail(e.target.value)}>
          <option value="">Any availability</option>
          <option value="open">Open</option>
          <option value="full">Full</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">No events match your filters.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(e => <EventCard key={e.id} event={e} />)}
        </div>
      )}
    </div>
  );
}
