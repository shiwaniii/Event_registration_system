import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { CalendarHeart, ChevronRight, LogOut } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const { pathname } = useLocation();

  const linkCls = ({ isActive }) =>
    `text-sm font-medium transition-colors rounded-md px-3 py-2 ${
      isActive
        ? 'bg-primary/10 text-primary font-semibold'
        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
    }`;

  return (
    <header className='sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur'>
      <div className='container flex h-16 items-center justify-between'>
        <Link to='/' className='flex items-center gap-2'>
          <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground'>
            <CalendarHeart className='h-5 w-5' />
          </div>
          <span className='text-lg font-bold tracking-tight'>Gather</span>
        </Link>

        {user && (
          <nav className='hidden md:flex items-center gap-6'>
            {user?.role === 'user' && (
              <NavLink to='/events' className={linkCls}>
                Events
              </NavLink>
            )}

            {user?.role === 'user' && (
              <NavLink to='/my-registrations' className={linkCls}>
                My Registrations
              </NavLink>
            )}
          </nav>
        )}

        <div className='flex items-center gap-2'>
          {user ? (
            <>
              <Link
                to='/profile'
                className='hidden sm:flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm hover:bg-accent'
              >
                <span className='flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <span className='font-medium'>{user.name}</span>
                <span className='text-xs text-muted-foreground'>
                  · {user.role}
                </span>
              </Link>

              {user?.role === 'admin' && pathname !== '/admin' && (
                <Button
                  variant='default'
                  size='sm'
                  onClick={() => nav('/admin')}
                  className='mx-4 flex items-center gap-1 hover:text-primary hover:bg-background'
                >
                  Back to Dashboard
                </Button>
              )}

              <Button
                variant='ghost'
                size='sm'
                onClick={() => {
                  logout();
                  nav('/');
                }}
              >
                <LogOut className='h-4 w-4' /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant='ghost' size='sm' onClick={() => nav('/auth')}>
                Log in
              </Button>

              <Button size='sm' onClick={() => nav('/auth?mode=signup')}>
                Get started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
