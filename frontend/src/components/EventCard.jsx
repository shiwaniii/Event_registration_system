import { Link } from 'react-router-dom';
import { Card, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { Calendar, MapPin, Users } from 'lucide-react';

export function EventCard({ event }) {
  const remaining = event.capacity - event.registered_count;
  const pct = Math.round((event.registered_count / event.capacity) * 100);
  const status = remaining <= 0 ? 'full' : remaining < event.capacity * 0.2 ? 'almost' : 'open';
  const badge = status === 'full' ? { v: 'danger', t: 'Full' } : status === 'almost' ? { v: 'warning', t: 'Almost full' } : { v: 'success', t: 'Open' };

  return (
    <Link to={`/events/${event.id}`}>
      <Card className="overflow-hidden h-full transition-all hover:shadow-lg hover:-translate-y-0.5">
        <div className="aspect-[16/9] bg-muted overflow-hidden">
          {event.image_url ? (
            <img src={event.image_url} alt={event.title} className="h-full w-full object-cover transition-transform hover:scale-105" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5" />
          )}
        </div>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="primary">{event.category}</Badge>
            <Badge variant={badge.v}>{badge.t}</Badge>
          </div>
          <h3 className="font-semibold text-lg line-clamp-1">{event.title}</h3>
          <div className="space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />{new Date(event.starts_at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}</div>
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4" />{event.location}</div>
            <div className="flex items-center gap-2"><Users className="h-4 w-4" />{event.registered_count} / {event.capacity} registered</div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(pct,100)}%` }} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
