import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { forgotPassword } from '../redux/slices/authSlice.js';

export default function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    await dispatch(forgotPassword({ email }));
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">We’ll email a reset link if the address exists.</div>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950" />
        <button className="w-full px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">Send link</button>
      </form>
    </div>
  );
}
