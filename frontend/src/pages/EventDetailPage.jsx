import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [event, setEvent] = useState(null);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  const load = async () => {
    try {
      const [eventRes, registrationsRes] = await Promise.all([
        api.getEvent(id),
        user ? api.myRegistrations() : Promise.resolve({ registrations: [] }),
      ]);
      setEvent(eventRes.event);
      setAlreadyRegistered(
        (registrationsRes.registrations || []).some(
          (registration) =>
            registration.event_id === Number(id) &&
            registration.status === 'active',
        ),
      );
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!id) return;
      try {
        const [eventRes, registrationsRes] = await Promise.all([
          api.getEvent(id),
          user ? api.myRegistrations() : Promise.resolve({ registrations: [] }),
        ]);
        if (cancelled) return;
        setEvent(eventRes.event);
        setAlreadyRegistered(
          (registrationsRes.registrations || []).some(
            (registration) =>
              registration.event_id === Number(id) &&
              registration.status === 'active',
          ),
        );
      } catch (e) {
        if (!cancelled) setErr(e.message);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  if (!event)
    return (
      <div className='container py-20 text-center text-muted-foreground'>
        Loading…
      </div>
    );

  const remaining = event.capacity - event.registered_count;
  const pct = Math.round((event.registered_count / event.capacity) * 100);

  const handleRegister = async () => {
    setErr(null);
    setMsg(null);
    if (!user) return nav('/auth?redirect=/events/' + id);
    if (user.role === 'admin')
      return setErr('Admins cannot register for events.');
    if (alreadyRegistered) {
      setErr('You are already registered for this event.');
      return;
    }
    setBusy(true);
    try {
      await api.register(event.id);
      setMsg(
        'You are registered! Check "My Registrations" to manage your spot.',
      );
      await load();
    } catch (e) {
      if (e.message === 'Already registered') {
        setAlreadyRegistered(true);
      }
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='container py-8 max-w-5xl'>
      <Link
        to='/events'
        className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6'
      >
        <ArrowLeft className='h-4 w-4' /> Back to events
      </Link>

      <div className='grid gap-8 md:grid-cols-[2fr_1fr]'>
        <div>
          <div className='aspect-[16/9] rounded-xl overflow-hidden bg-muted mb-6'>
            {event.image_url && (
              <img
                src={event.image_url}
                alt={event.title}
                className='h-full w-full object-cover'
              />
            )}
          </div>
          <Badge variant='primary' className='mb-3'>
            {event.category}
          </Badge>
          <h1 className='text-4xl font-bold tracking-tight'>{event.title}</h1>
          <p className='mt-4 text-muted-foreground leading-relaxed whitespace-pre-line'>
            {event.description}
          </p>
        </div>

        <Card className='h-fit sticky top-24'>
          <CardContent className='p-6 space-y-5'>
            <div className='space-y-3 text-sm'>
              <div className='flex items-start gap-3'>
                <Calendar className='h-5 w-5 text-primary mt-0.5' />
                <div>
                  <div className='font-medium'>Date & time</div>
                  <div className='text-muted-foreground'>
                    {new Date(event.starts_at).toLocaleString(undefined, {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>
              </div>
              <div className='flex items-start gap-3'>
                <MapPin className='h-5 w-5 text-primary mt-0.5' />
                <div>
                  <div className='font-medium'>Location</div>
                  <div className='text-muted-foreground'>{event.location}</div>
                </div>
              </div>
              <div className='flex items-start gap-3'>
                <Users className='h-5 w-5 text-primary mt-0.5' />
                <div className='flex-1'>
                  <div className='font-medium'>Capacity</div>
                  <div className='text-muted-foreground mb-2'>
                    {event.registered_count} of {event.capacity} spots taken
                  </div>
                  <div className='h-2 rounded-full bg-muted overflow-hidden'>
                    <div
                      className='h-full bg-primary'
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className='border-t pt-5'>
              {remaining <= 0 ? (
                <Badge variant='danger' className='w-full justify-center py-2'>
                  Sold out
                </Badge>
              ) : (
                <div className='text-sm text-muted-foreground mb-3'>
                  <span className='font-semibold text-foreground'>
                    {remaining}
                  </span>{' '}
                  {remaining === 1 ? 'spot' : 'spots'} remaining
                </div>
              )}
              <Button
                className='w-full'
                size='lg'
                disabled={
                  busy ||
                  remaining <= 0 ||
                  user?.role === 'admin' ||
                  alreadyRegistered
                }
                onClick={handleRegister}
              >
                {user?.role === 'admin'
                  ? 'Admins cannot register'
                  : alreadyRegistered
                    ? 'Already registered'
                    : busy
                      ? 'Registering…'
                      : remaining <= 0
                        ? 'Event full'
                        : 'Register now'}
              </Button>
              {msg && (
                <div className='mt-3 flex items-start gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-md p-3'>
                  <CheckCircle2 className='h-4 w-4 mt-0.5' />
                  {msg}
                </div>
              )}
              {err && (
                <div className='mt-3 text-sm text-red-700 bg-red-50 rounded-md p-3'>
                  {err}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
