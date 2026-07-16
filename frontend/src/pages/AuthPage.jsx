import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { CalendarHeart } from 'lucide-react';

export default function AuthPage() {
  const [params, setParams] = useSearchParams();
  const [mode, setMode] = useState(
    params.get('mode') === 'signup' ? 'signup' : 'login',
  );
  const { login, signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const nextMode = params.get('mode') === 'signup' ? 'signup' : 'login';
    setMode(nextMode);
  }, [params]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    const nextParams = new URLSearchParams(params);
    if (nextMode === 'login') nextParams.delete('mode');
    else nextParams.set('mode', 'signup');
    setParams(nextParams, { replace: true });
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : mode === 'signup'
            ? await signup(form.name, form.email, form.password)
            : null;

      const redirect = params.get('redirect');
      if (redirect) nav(redirect);
      else if (user.role === 'admin') nav('/admin');
      else nav('/events');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='container py-16 max-w-md'>
      <div className='text-center mb-8'>
        <div className='mx-auto h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-4'>
          <CalendarHeart className='h-6 w-6' />
        </div>
        <h1 className='text-3xl font-bold tracking-tight'>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className='text-muted-foreground mt-2'>
          {mode === 'login'
            ? 'Log in to manage your events.'
            : 'Join Gather to start registering.'}
        </p>
      </div>

      <Card>
        <CardContent className='p-6'>
          <form onSubmit={submit} className='space-y-4'>
            {mode === 'signup' && (
              <div className='space-y-2'>
                <Label>Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder='Your name'
                />
              </div>
            )}
            <div className='space-y-2'>
              <Label>Email</Label>
              <Input
                type='email'
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder='you@example.com'
              />
            </div>
            <div className='space-y-2'>
              <Label>Password</Label>
              <Input
                type='password'
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder='••••••••'
              />
            </div>
            {err && (
              <div className='text-sm text-red-700 bg-red-50 rounded-md p-3'>
                {err}
              </div>
            )}
            <Button type='submit' className='w-full' size='lg' disabled={busy}>
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Log in'
                  : 'Create account'}
            </Button>
          </form>

          <div className='mt-6 text-center text-sm text-muted-foreground'>
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button
                  type='button'
                  onClick={() => switchMode('signup')}
                  className='text-primary font-medium hover:underline'
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type='button'
                  onClick={() => switchMode('login')}
                  className='text-primary font-medium hover:underline'
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
