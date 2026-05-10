import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>© {new Date().getFullYear()} E-Commerce</div>
          <div>Built with React + Express + PostgreSQL</div>
        </div>
      </div>
    </footer>
  );
}
