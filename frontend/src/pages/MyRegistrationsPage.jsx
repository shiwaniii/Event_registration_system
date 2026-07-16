import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Calendar, MapPin, X } from 'lucide-react';

export default function MyRegistrationsPage() {
  const [regs, setRegs] = useState([]);
  const [err, setErr] = useState(null);

  const load = () =>
    api.myRegistrations().then((r) => setRegs(r.registrations));
  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this registration?')) return;
    try {
      await api.cancelRegistration(id);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const active = regs.filter((r) => r.status === 'active');
  const past = regs.filter((r) => r.status === 'cancelled');

  return (
    <div className='container py-10 max-w-4xl'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold tracking-tight'>My registrations</h1>
        <p className='text-muted-foreground mt-1'>
          Manage the events you have signed up for.
        </p>
      </div>

      {err && (
        <div className='mb-4 text-sm text-red-700 bg-red-50 rounded-md p-3'>
          {err}
        </div>
      )}

      <h2 className='text-lg font-semibold mb-3'>Active ({active.length})</h2>
      {active.length === 0 ? (
        <Card>
          <CardContent className='p-8 text-center text-muted-foreground'>
            You have no active registrations.{' '}
            <Link to='/events' className='text-primary hover:underline'>
              Browse events
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4'>
          {active.map((r) => (
            <Card key={r.id}>
              <CardContent className='p-5 flex items-center gap-4'>
                <div className='h-20 w-28 rounded-lg overflow-hidden bg-muted flex-shrink-0'>
                  {r.image_url && (
                    <img
                      src={r.image_url}
                      alt=''
                      className='h-full w-full object-cover'
                    />
                  )}
                </div>
                <div className='flex-1 min-w-0'>
                  <Link
                    to={`/events/${r.event_id}`}
                    className='font-semibold hover:underline'
                  >
                    {r.title}
                  </Link>
                  <div className='text-sm text-muted-foreground mt-1 space-y-0.5'>
                    <div className='flex items-center gap-2'>
                      <Calendar className='h-3.5 w-3.5' />
                      {new Date(r.starts_at).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                    <div className='flex items-center gap-2'>
                      <MapPin className='h-3.5 w-3.5' />
                      {r.location}
                    </div>
                  </div>
                  <div className='text-xs text-muted-foreground mt-1'>
                    Registered {new Date(r.registered_at).toLocaleDateString()}
                  </div>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => cancel(r.id)}
                >
                  <X className='h-4 w-4' /> Cancel
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <>
          <h2 className='text-lg font-semibold mt-10 mb-3'>
            Cancelled ({past.length})
          </h2>
          <div className='grid gap-3'>
            {past.map((r) => (
              <Card key={r.id} className='opacity-70'>
                <CardContent className='p-4 flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>{r.title}</div>
                    <div className='text-xs text-muted-foreground'>
                      Cancelled{' '}
                      {r.cancelled_at
                        ? new Date(r.cancelled_at).toLocaleDateString()
                        : ''}
                    </div>
                  </div>
                  <Badge variant='danger'>Cancelled</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
