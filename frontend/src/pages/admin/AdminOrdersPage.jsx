import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminOrders } from '../../redux/slices/adminSlice.js';
import { formatPrice } from '../../utils/format.js';

export default function AdminOrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.admin.orders);

  useEffect(() => {
    dispatch(fetchAdminOrders({ page: 1, limit: 20 }));
  }, [dispatch]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Orders</h1>
      <div className="mt-6 space-y-3">
        {(orders?.items || []).map((o) => (
          <div key={o.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="font-medium">{o.id}</div>
              <div className="text-sm">{formatPrice(o.total)}</div>
            </div>
            <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {o.user?.email} • {o.status} • {o.paymentStatus}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
