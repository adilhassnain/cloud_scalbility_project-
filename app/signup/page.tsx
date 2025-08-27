'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    // create profile row
    const user = data.user;
    if (user) {
      await fetch('/api/items', { method: 'GET' }); // warm
    }
    router.push('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto card space-y-4">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-1">
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required className="w-full" />
        </div>
        <div className="space-y-1">
          <label>Password</label>
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required className="w-full" />
        </div>
        <button disabled={loading} className="btn w-full">{loading ? 'Creating...' : 'Sign up'}</button>
      </form>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <p className="text-xs opacity-70">After sign up, check your email to confirm if email confirmations are enabled in Supabase.</p>
    </div>
  )
}
