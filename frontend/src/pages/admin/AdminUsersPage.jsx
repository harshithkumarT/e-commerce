import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminUsers } from '../../redux/slices/adminSlice.js';

export default function AdminUsersPage() {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.admin.users);

  useEffect(() => {
    dispatch(fetchAdminUsers({ page: 1, limit: 20 }));
  }, [dispatch]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className="mt-6 space-y-3">
        {(users?.items || []).map((u) => (
          <div key={u.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="font-medium">{u.email}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{u.role}</div>
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{u.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
