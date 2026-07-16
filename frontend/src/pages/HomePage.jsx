import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { EventCard } from '../components/EventCard';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { ArrowRight, Sparkles, Users, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Community Organizer',
    text: 'Gather made running our monthly meetups effortless. Capacity limits just work — no more overbookings.',
  },
  {
    name: 'Marcus Reed',
    role: 'Volunteer Lead',
    text: 'The cleanest event registration flow I have used. Signups and cancellations are instant.',
  },
  {
    name: 'Priya Kapoor',
    role: 'Event Attendee',
    text: 'One click to register, one click to cancel. I love how simple it is to manage my events in one place.',
  },
];

export default function HomePage() {
  const [events, setEvents] = useState([]);

  const { user } = useAuth();

  useEffect(() => {
    api
      .listEvents()
      .then((r) => setEvents(r.events.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero */}
      <section className='relative overflow-hidden'>
        <div className='absolute inset-0 bg-gradient-to-br from-accent/40 via-background to-background' />
        <div className='container relative py-20 md:py-28 grid gap-10 md:grid-cols-2 items-center'>
          <div className='space-y-6 stagger'>
            <div className='inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground'>
              <Sparkles className='h-3.5 w-3.5 text-primary' /> Built for
              communities that show up
            </div>
            <h1 className='text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]'>
              Bring people <span className='text-primary'>together</span>, one
              event at a time.
            </h1>
            <p className='text-lg text-muted-foreground max-w-lg'>
              Discover local events, reserve your spot in seconds, and manage
              every registration from a single elegant dashboard.
            </p>
            <div className='flex flex-wrap gap-3'>
              <Link to='/events'>
                <Button size='lg'>
                  Browse events <ArrowRight className='h-4 w-4' />
                </Button>
              </Link>
              {!user && (
                <Link to='/auth?mode=signup'>
                  <Button size='lg' variant='outline'>
                    Create account
                  </Button>
                </Link>
              )}
            </div>
            <div className='flex items-center gap-6 pt-4 text-sm text-muted-foreground'>
              <div>
                <span className='text-2xl font-bold text-foreground'>10k+</span>
                <br />
                Attendees
              </div>
              <div>
                <span className='text-2xl font-bold text-foreground'>500+</span>
                <br />
                Events hosted
              </div>
              <div>
                <span className='text-2xl font-bold text-foreground'>
                  99.9%
                </span>
                <br />
                Uptime
              </div>
            </div>
          </div>
          <div className='relative'>
            <div className='aspect-[4/3] rounded-2xl bg-gradient-to-br from-primary/30 to-accent overflow-hidden shadow-2xl animate-float'>
              <img
                src='https://images.unsplash.com/photo-1511578314322-379afb476865?w=1000'
                alt='Community'
                className='h-full w-full object-cover'
              />
            </div>
            <div className='absolute -bottom-6 -left-6 hidden md:block'>
              <Card className='w-64 shadow-xl animate-fade-up pop-on-hover'>
                <CardContent className='p-4 flex items-center gap-3'>
                  <div className='h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center'>
                    <Users className='h-5 w-5 text-primary' />
                  </div>
                  <div>
                    <div className='text-sm font-semibold'>Live capacity</div>
                    <div className='text-xs text-muted-foreground'>
                      No overbookings, ever
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className='container py-20'>
        <div className='text-center max-w-2xl mx-auto space-y-3'>
          <h2 className='text-3xl font-bold tracking-tight'>
            Everything you need to run great events
          </h2>
          <p className='text-muted-foreground'>
            A focused toolkit for organizers and a delightful experience for
            attendees.
          </p>
        </div>
        <div className='grid gap-6 md:grid-cols-3 mt-12 stagger'>
          {[
            {
              icon: Zap,
              title: 'Instant registration',
              desc: 'One-click signups with real-time capacity checks that never overbook.',
            },
            {
              icon: ShieldCheck,
              title: 'Secure by default',
              desc: 'Role-based access and audit trails for every registration and cancellation.',
            },
            {
              icon: Users,
              title: 'Attendee dashboard',
              desc: 'Members manage every event they signed up for in one clean view.',
            },
          ].map((f) => (
            <Card key={f.title}>
              <CardContent className='p-6 space-y-3'>
                <div className='h-11 w-11 rounded-lg bg-accent flex items-center justify-center'>
                  <f.icon className='h-5 w-5 text-primary' />
                </div>
                <div className='font-semibold text-lg'>{f.title}</div>
                <div className='text-sm text-muted-foreground'>{f.desc}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Upcoming events */}
      <section className='container py-10'>
        <div className='flex items-end justify-between mb-8'>
          <div>
            <h2 className='text-3xl font-bold tracking-tight'>
              Upcoming events
            </h2>
            <p className='text-muted-foreground mt-1'>
              Handpicked gatherings happening near you.
            </p>
          </div>
          <Link
            to='/events'
            className='text-sm font-medium text-primary hover:underline'
          >
            View all →
          </Link>
        </div>
        <div className='grid gap-6 md:grid-cols-3 stagger'>
          {events.map((e) => (
            <div key={e.id} className='animate-fade-up'>
              <EventCard event={e} />
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className='container py-20'>
        <div className='text-center max-w-2xl mx-auto space-y-3'>
          <h2 className='text-3xl font-bold tracking-tight'>
            Loved by organizers and attendees
          </h2>
          <p className='text-muted-foreground'>
            Real feedback from communities using Gather every week.
          </p>
        </div>
        <div className='grid gap-6 md:grid-cols-3 mt-12 stagger'>
          {testimonials.map((t) => (
            <Card
              key={t.name}
              className='h-full border-primary/10 bg-gradient-to-br from-background via-background to-accent/40 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.35)] transition-transform duration-200 hover:-translate-y-1'
            >
              <CardContent className='p-6 space-y-4'>
                <div className='mb-2 flex items-center gap-2 text-primary'>
                  <Sparkles className='h-4 w-4' />
                  <span className='text-xs font-semibold uppercase tracking-[0.2em]'>Community love</span>
                </div>
                <p className='text-sm leading-relaxed text-foreground/90'>"{t.text}"</p>
                <div className='flex items-center gap-3 pt-3 border-t border-border/70'>
                  <div className='h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center font-semibold text-primary'>
                    {t.name[0]}
                  </div>
                  <div>
                    <div className='text-sm font-semibold'>{t.name}</div>
                    <div className='text-xs text-muted-foreground'>
                      {t.role}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className='container pb-20'>
          <div className='rounded-2xl bg-primary text-primary-foreground p-10 md:p-16 text-center relative overflow-hidden animate-fade-up'>
            <h2 className='text-3xl md:text-4xl font-bold'>
              Ready to host or join your next event?
            </h2>
            <p className='mt-3 text-primary-foreground/80 max-w-xl mx-auto'>
              Create a free account and start registering in under a minute.
            </p>
            <div className='mt-6 flex justify-center gap-3'>
              <Link to='/auth?mode=signup'>
                <Button size='lg' variant='secondary'>
                  Get started free
                </Button>
              </Link>
              <Link to='/events'>
                <Button
                  size='lg'
                  variant='outline'
                  className='bg-transparent border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10'
                >
                  Explore events
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
