import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { createStripeSession, fetchOrder } from '../redux/slices/ordersSlice.js';
import { formatPrice } from '../utils/format.js';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const order = useSelector((s) => s.orders.current);

  useEffect(() => {
    dispatch(fetchOrder(id));
  }, [dispatch, id]);

  if (!order) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-sm text-slate-500 dark:text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Order</h1>
          <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{order.id}</div>
        </div>
        {order.paymentStatus !== 'PAID' && (
          <button
            type="button"
            onClick={() => dispatch(createStripeSession(order.id))}
            className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
          >
            Pay Now
          </button>
        )}
      </div>

      <div className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="text-sm text-slate-500 dark:text-slate-400">Status</div>
        <div className="mt-1 font-medium">{order.status} • {order.paymentStatus}</div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Subtotal</div>
            <div className="font-medium">{formatPrice(order.subtotal)}</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Tax</div>
            <div className="font-medium">{formatPrice(order.tax)}</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Shipping</div>
            <div className="font-medium">{formatPrice(order.shipping)}</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Total</div>
            <div className="font-semibold">{formatPrice(order.total)}</div>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {(order.items || []).map((i) => (
          <div key={i.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-medium">{i.product?.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Qty: {i.quantity}</div>
            </div>
            <div className="text-sm font-medium">{formatPrice(i.totalPrice)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
