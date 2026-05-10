import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminStats } from '../../redux/slices/adminSlice.js';

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const stats = useSelector((s) => s.admin.stats);

  useEffect(() => {
    dispatch(fetchAdminStats());
  }, [dispatch]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Revenue', value: stats ? Number(stats.revenue).toFixed(2) : '—' },
          { label: 'Orders', value: stats?.ordersCount ?? '—' },
          { label: 'Paid Orders', value: stats?.paidOrdersCount ?? '—' },
          { label: 'Users', value: stats?.usersCount ?? '—' }
        ].map((c) => (
          <div key={c.label} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-sm text-slate-500 dark:text-slate-400">{c.label}</div>
            <div className="mt-1 text-xl font-semibold">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
