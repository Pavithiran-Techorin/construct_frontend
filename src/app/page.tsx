'use client';
import { useState, KeyboardEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { login } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { extractError } from '@/lib/utils';

export default function LoginPage() {
  const { setUser } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleLogin = async () => {
    setErr('');
    setLoading(true);
    try {
      const res = await login(email, pass);
      setUser(res.data.user);
      toast.success(`Welcome back, ${res.data.user.first_name}!`);
      router.push('/dashboard');
    } catch (e) {
      setErr(extractError(e));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div
      className="min-h-screen bg-[#0c0e14] flex items-center justify-center"
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg,transparent,transparent 40px,#f9731608 40px,#f9731608 41px)',
      }}
    >
      <div className="relative w-[420px] bg-surface border border-border-strong rounded-2xl p-10 overflow-hidden">
        {/* top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand to-amber-400" />

        <div className="font-display text-3xl font-black text-brand mb-1">
          ⚡ CONSTRUCTSITE
        </div>
        <p className="text-sm text-slate-500 mb-8">
          Attendance &amp; Payments Management
        </p>

        {err && <div className="alert-error">{err}</div>}

        <div className="mb-4">
          <label className="form-label">Email Address</label>
          <input
            className="form-input"
            type="email"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setEmail(e.target.value)
            }
            placeholder="Enter your email"
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="mb-6">
          <label className="form-label">Password</label>
          <input
            className="form-input"
            type="password"
            value={pass}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setPass(e.target.value)
            }
            placeholder="Enter your password"
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          className="btn btn-primary w-full justify-center py-3 text-base"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Signing in…' : 'Sign In →'}
        </button>
      </div>
    </div>
  );
}
