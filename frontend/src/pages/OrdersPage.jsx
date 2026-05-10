import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../redux/slices/ordersSlice.js';
import { formatPrice } from '../utils/format.js';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.orders.items);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <div className="text-sm text-slate-500 dark:text-slate-400">No orders yet.</div>
        ) : (
          items.map((o) => (
            <Link
              key={o.id}
              to={`/orders/${o.id}`}
              className="block border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="font-medium">Order {o.id.slice(0, 8)}...</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{formatPrice(o.total)}</div>
              </div>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Status: {o.status} • Payment: {o.paymentStatus}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
