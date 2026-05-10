import React from 'react';

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
      <div className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-transparent animate-spin" />
      <span>{label}</span>
    </div>
  );
}
