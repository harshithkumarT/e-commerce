import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { checkout, createStripeSession } from '../redux/slices/ordersSlice.js';
import { api } from '../services/api.js';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const cart = useSelector((s) => s.cart.cart);
  const [addresses, setAddresses] = useState([]);
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [billingAddressId, setBillingAddressId] = useState('');

  useEffect(() => {
    async function load() {
      const { data } = await api.get('/users/addresses');
      setAddresses(data.items || []);

      const def = (data.items || []).find((a) => a.isDefault);
      if (def) {
        setShippingAddressId(def.id);
        setBillingAddressId(def.id);
      }
    }
    load();
  }, []);

  async function placeOrder() {
    if (!cart?.items?.length) {
      toast.error('Cart is empty');
      return;
    }
    if (!shippingAddressId || !billingAddressId) {
      toast.error('Select shipping and billing addresses');
      return;
    }
    const action = await dispatch(checkout({ shippingAddressId, billingAddressId }));
    if (action.meta.requestStatus !== 'fulfilled') return;
    const order = action.payload;

    // Attempt Stripe payment; if not configured, user can still see order.
    const payAction = await dispatch(createStripeSession(order.id));
    if (payAction.meta.requestStatus !== 'fulfilled') {
      toast('Stripe not configured. Order created as UNPAID.');
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">Select addresses and confirm order.</div>

      <div className="mt-6 grid grid-cols-1 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-medium">Shipping Address</div>
          <select
            value={shippingAddressId}
            onChange={(e) => setShippingAddressId(e.target.value)}
            className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <option value="">Select...</option>
            {addresses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label ? `${a.label} - ` : ''}{a.line1}, {a.city}
              </option>
            ))}
          </select>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-medium">Billing Address</div>
          <select
            value={billingAddressId}
            onChange={(e) => setBillingAddressId(e.target.value)}
            className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <option value="">Select...</option>
            {addresses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label ? `${a.label} - ` : ''}{a.line1}, {a.city}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={placeOrder}
          className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
        >
          Place Order & Pay
        </button>
      </div>
    </div>
  );
}
