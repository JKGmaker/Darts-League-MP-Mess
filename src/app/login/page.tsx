'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      window.location.replace(redirect);
    } else {
      setError('Login failed — no session returned. Please try again.');
      setLoading(false);
    }
  };

  const isScorer = false;

  return (
    <div className="min-h-screen bg-charcoal-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <span className="text-5xl block mb-4">{isScorer ? '🎯' : '🎯'}</span>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {isScorer ? 'Scorer Login' : 'MP Mess Admin HQ'}
          </h1>
          <p className="text-emerald-400 text-sm font-medium mt-1 tracking-wider">
            {isScorer ? 'MATCH SCORER ACCESS' : 'ADMIN TERMINAL'}
          </p>
        </div>

        <div className="bg-charcoal-900 border border-emerald-900/50 rounded-2xl p-8 shadow-2xl shadow-emerald-950/20">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="scorer@mpmess.com"
                className="w-full bg-charcoal-950 border border-emerald-900/60 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-charcoal-950 border border-emerald-900/60 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all"
              />
            </div>

            {error && (
              <div className="bg-rose-950/40 border border-rose-800/50 rounded-lg px-4 py-3">
                <p className="text-rose-400 text-xs font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:text-emerald-700 text-white font-black text-sm py-3 rounded-lg transition-all tracking-wide"
            >
              {loading ? 'Authenticating...' : isScorer ? 'Start Scoring' : 'Access Admin HQ'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          <a href="/" className="hover:text-gray-400 transition-colors">← Back to MP Mess Home</a>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-charcoal-950 flex items-center justify-center">
        <p className="text-emerald-400 text-sm animate-pulse">Loading...</p>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
