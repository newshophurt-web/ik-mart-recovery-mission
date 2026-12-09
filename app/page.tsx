'use client';

import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import IKMartRecoveryMission from './IKMartApp';

export default function Home() {
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    const loadSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
        if (data) setProfile(data);
      }
      setAuthLoading(false);
    };
    loadSession();
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setLoginError(error.message); return; }
    if (data.user) {
      const { data: userProf, error: profErr } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
      if (profErr || !userProf) {
        setLoginError('Profile missing in public.profiles. Run Step 2 SQL.');
        return;
      }
      setProfile(userProf);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-400 font-bold">Connecting to IK MART Secure Cloud...</div>;
  }

  if (isSupabaseConfigured && !profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <form onSubmit={handleSignIn} className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-2xl">
          <div className="text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-black text-lg flex items-center justify-center mx-auto mb-2">IK</div>
            <h1 className="text-lg font-black text-white">IK MART RECOVERY MISSION</h1>
            <p className="text-xs text-amber-400">Owner & Staff Secure Portal</p>
          </div>
          {loginError && <div className="p-2.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-xs text-rose-300">{loginError}</div>}
          <div>
            <label className="text-xs text-slate-400 block mb-1">Email ID</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@ikmart.in" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-white" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm">Sign In</button>
        </form>
      </div>
    );
  }

  return <IKMartRecoveryMission />;
}