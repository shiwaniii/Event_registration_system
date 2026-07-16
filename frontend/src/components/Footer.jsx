import { Link, useLocation } from 'react-router-dom';
import { Instagram, Linkedin, Twitter } from 'lucide-react';

export function Footer() {
  const { pathname } = useLocation();

  const links = [
    { label: 'Browse Events', to: '/events' },
    { label: 'My Registrations', to: '/my-registrations' },
    { label: 'Create Account', to: '/auth?mode=signup' },
  ];

  const socials = [
    { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
    { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
    { label: 'Twitter', href: 'https://x.com', icon: Twitter },
  ];

  return (
    <footer
      className={`${pathname !== '/' ? 'hidden' : 'block border-t bg-muted/30 mt-16'}`}
    >
      <div className='container py-10 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]'>
        <div>
          <div className='font-bold text-lg'>Gather</div>
          <p className='text-sm text-muted-foreground mt-2 max-w-sm'>
            Connecting communities through meaningful events.
          </p>
        </div>

        <div>
          <div className='font-semibold text-sm mb-3'>Explore</div>
          <ul className='space-y-2 text-sm'>
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className='text-muted-foreground transition-colors hover:text-foreground'
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className='font-semibold text-sm mb-3'>Follow us</div>
          <div className='flex items-center gap-3'>
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target='_blank'
                rel='noreferrer'
                aria-label={label}
                className='flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary'
              >
                <Icon className='h-4 w-4' />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className='border-t py-6 text-center text-xs text-muted-foreground'>
        © {new Date().getFullYear()} Gather. All rights reserved.
      </div>
    </footer>
  );
}
