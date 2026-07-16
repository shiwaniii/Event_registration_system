import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, password: '' });
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(null); setMsg(null); setBusy(true);
    try {
      const patch = { name: form.name, email: form.email };
      if (form.password) patch.password = form.password;
      const r = await api.updateMe(patch);
      setUser(r.user);
      setMsg('Profile updated successfully.');
      setForm({ ...form, password: '' });
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="container py-10 max-w-xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1">Update your name, email, or password.</p>
      </div>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
            <div className="space-y-2"><Label>New password (optional)</Label><Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Leave blank to keep current" /></div>
            {msg && <div className="text-sm text-emerald-700 bg-emerald-50 rounded-md p-3">{msg}</div>}
            {err && <div className="text-sm text-red-700 bg-red-50 rounded-md p-3">{err}</div>}
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
