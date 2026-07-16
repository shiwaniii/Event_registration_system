import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label, Select, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Download, Plus, Pencil, Trash2, X } from 'lucide-react';

const emptyEvent = { title:'', description:'', location:'', starts_at:'', capacity:50, category:'General', image_url:'' };

export default function AdminPage() {
  const [tab, setTab] = useState('registrations');
  const [events, setEvents] = useState([]);
  const [regs, setRegs] = useState([]);
  const [filters, setFilters] = useState({ eventId:'', status:'', from:'', to:'' });
  const [editing, setEditing] = useState(null); // event object or null
  const [showForm, setShowForm] = useState(false);
  const [err, setErr] = useState(null);

  const loadEvents = () => api.listEvents().then(r => setEvents(r.events));
  const loadRegs = () => api.adminRegistrations(filters).then(r => setRegs(r.registrations));

  useEffect(() => { loadEvents(); }, []);
  useEffect(() => { loadRegs(); }, [filters]);

  const stats = useMemo(() => {
    const total = regs.length;
    const active = regs.filter(r => r.status === 'active').length;
    const cancelled = regs.filter(r => r.status === 'cancelled').length;
    return { total, active, cancelled };
  }, [regs]);

  const saveEvent = async (e) => {
    e.preventDefault(); setErr(null);
    const payload = { ...editing, capacity: parseInt(editing.capacity, 10), image_url: editing.image_url || null };
    try {
      if (editing.id) await api.updateEvent(editing.id, payload);
      else await api.createEvent(payload);
      setShowForm(false); setEditing(null); await loadEvents(); await loadRegs();
    } catch (e) { setErr(e.message); }
  };

  const deleteEvent = async (id) => {
    if (!confirm('Delete this event and all its registrations?')) return;
    await api.deleteEvent(id); await loadEvents(); await loadRegs();
  };

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage events and view all registrations.</p>
        </div>
        <Button onClick={() => { setEditing({...emptyEvent}); setShowForm(true); }}><Plus className="h-4 w-4" /> New event</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Total events</div><div className="text-3xl font-bold mt-1">{events.length}</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Active registrations</div><div className="text-3xl font-bold mt-1 text-primary">{stats.active}</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Cancellations</div><div className="text-3xl font-bold mt-1">{stats.cancelled}</div></CardContent></Card>
      </div>

      <div className="flex gap-2 border-b mb-6">
        {['registrations','events'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px capitalize ${tab===t?'border-primary text-foreground':'border-transparent text-muted-foreground hover:text-foreground'}`}>{t}</button>
        ))}
      </div>

      {tab === 'registrations' && (
        <>
          <div className="grid gap-3 md:grid-cols-5 mb-6">
            <Select value={filters.eventId} onChange={e => setFilters({...filters, eventId: e.target.value})}>
              <option value="">All events</option>
              {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
            </Select>
            <Select value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
              <option value="">Any status</option>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
            </Select>
            <Input type="date" value={filters.from} onChange={e => setFilters({...filters, from: e.target.value})} />
            <Input type="date" value={filters.to} onChange={e => setFilters({...filters, to: e.target.value})} />
            <Button variant="outline" onClick={() => api.adminExport(filters)}><Download className="h-4 w-4" /> Export CSV</Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th className="p-3 font-medium">Attendee</th>
                    <th className="p-3 font-medium">Event</th>
                    <th className="p-3 font-medium">Registered</th>
                    <th className="p-3 font-medium">Cancelled</th>
                    <th className="p-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {regs.length === 0 ? (
                    <tr><td colSpan="5" className="p-8 text-center text-muted-foreground">No registrations match your filters.</td></tr>
                  ) : regs.map(r => (
                    <tr key={r.id} className="border-t">
                      <td className="p-3"><div className="font-medium">{r.user_name}</div><div className="text-xs text-muted-foreground">{r.user_email}</div></td>
                      <td className="p-3">{r.event_title}</td>
                      <td className="p-3 text-muted-foreground">{new Date(r.registered_at).toLocaleString()}</td>
                      <td className="p-3 text-muted-foreground">{r.cancelled_at ? new Date(r.cancelled_at).toLocaleString() : '—'}</td>
                      <td className="p-3">{r.status === 'active' ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Cancelled</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {tab === 'events' && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Title</th>
                  <th className="p-3 font-medium">Date</th>
                  <th className="p-3 font-medium">Location</th>
                  <th className="p-3 font-medium">Capacity</th>
                  <th className="p-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {events.map(e => (
                  <tr key={e.id} className="border-t">
                    <td className="p-3 font-medium">{e.title}</td>
                    <td className="p-3 text-muted-foreground">{new Date(e.starts_at).toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">{e.location}</td>
                    <td className="p-3">{e.registered_count} / {e.capacity}</td>
                    <td className="p-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing({ ...e, starts_at: new Date(e.starts_at).toISOString().slice(0,16) }); setShowForm(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteEvent(e.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {showForm && editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowForm(false)}>
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{editing.id ? 'Edit event' : 'New event'}</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}><X className="h-4 w-4" /></Button>
              </div>
              <form onSubmit={saveEvent} className="space-y-4">
                <div className="space-y-2"><Label>Title</Label><Input required value={editing.title} onChange={e => setEditing({...editing, title: e.target.value})} /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={editing.description} onChange={e => setEditing({...editing, description: e.target.value})} rows={4} /></div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2"><Label>Location</Label><Input required value={editing.location} onChange={e => setEditing({...editing, location: e.target.value})} /></div>
                  <div className="space-y-2"><Label>Category</Label><Input value={editing.category} onChange={e => setEditing({...editing, category: e.target.value})} /></div>
                  <div className="space-y-2"><Label>Starts at</Label><Input type="datetime-local" required value={editing.starts_at} onChange={e => setEditing({...editing, starts_at: e.target.value})} /></div>
                  <div className="space-y-2"><Label>Capacity</Label><Input type="number" min="1" required value={editing.capacity} onChange={e => setEditing({...editing, capacity: e.target.value})} /></div>
                </div>
                <div className="space-y-2"><Label>Image URL</Label><Input value={editing.image_url || ''} onChange={e => setEditing({...editing, image_url: e.target.value})} placeholder="https://…" /></div>
                {err && <div className="text-sm text-red-700 bg-red-50 rounded-md p-3">{err}</div>}
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                  <Button type="submit">{editing.id ? 'Save changes' : 'Create event'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
