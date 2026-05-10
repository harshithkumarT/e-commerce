import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { resetPassword } from '../redux/slices/authSlice.js';

export default function ResetPasswordPage() {
  const dispatch = useDispatch();
  const [sp] = useSearchParams();
  const [token, setToken] = useState(sp.get('token') || '');
  const [password, setPassword] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    await dispatch(resetPassword({ token, password }));
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Reset password</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token" className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <button className="w-full px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Reset</button>
      </form>
    </div>
  );
}
