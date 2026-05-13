import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { checkout, createStripeSession } from '../redux/slices/ordersSlice.js';
import { fetchCart } from '../redux/slices/cartSlice.js';
import { api } from '../services/api.js';
import { formatPrice } from '../utils/format.js';

const emptyAddr = { label: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: '', isDefault: false };

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector((s) => s.cart.cart);
  const [addresses, setAddresses] = useState([]);
  const [shippingAddressId, setShippingAddressId] = useState('');
  const [billingAddressId, setBillingAddressId] = useState('');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState(emptyAddr);
  const [placing, setPlacing] = useState(false);

  // Make sure cart is loaded
  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    async function load() {
      const { data } = await api.get('/users/addresses');
      const items = data.items || [];
      setAddresses(items);

      const def = items.find((a) => a.isDefault);
      if (def) {
        setShippingAddressId(def.id);
        setBillingAddressId(def.id);
      } else if (items.length === 1) {
        setShippingAddressId(items[0].id);
        setBillingAddressId(items[0].id);
      }
    }
    load();
  }, []);

  async function saveAddress(e) {
    e.preventDefault();
    if (!newAddr.line1 || !newAddr.city || !newAddr.state || !newAddr.postalCode || !newAddr.country) {
      toast.error('Fill in all required address fields');
      return;
    }
    try {
      const { data } = await api.post('/users/addresses', newAddr);
      const saved = data.item;
      setAddresses((prev) => [...prev, saved]);
      setShippingAddressId(saved.id);
      setBillingAddressId(saved.id);
      setNewAddr(emptyAddr);
      setShowAddrForm(false);
      toast.success('Address saved');
    } catch (err) {
      toast.error('Failed to save address');
    }
  }

  async function placeOrder() {
    if (!cart?.items?.length) {
      toast.error('Your cart is empty. Add some products first!');
      return;
    }
    if (!shippingAddressId || !billingAddressId) {
      toast.error('Please select or add shipping and billing addresses');
      return;
    }
    setPlacing(true);
    try {
      const action = await dispatch(checkout({ shippingAddressId, billingAddressId }));
      if (action.meta.requestStatus !== 'fulfilled') {
        setPlacing(false);
        return;
      }
      const order = action.payload;

      // Attempt Stripe payment; if not configured, user can still see order.
      const payAction = await dispatch(createStripeSession(order.id));
      if (payAction.meta.requestStatus !== 'fulfilled') {
        toast('Stripe not configured. Order created as UNPAID.');
        navigate(`/orders/${order.id}`);
      }
    } finally {
      setPlacing(false);
    }
  }

  const cartItems = cart?.items || [];
  const subtotal = cartItems.reduce((sum, i) => sum + Number(i.unitPrice) * i.quantity, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">Review your order and confirm.</div>

      {/* Cart Summary */}
      <div className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="font-medium mb-3">Order Summary</div>
        {cartItems.length === 0 ? (
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Your cart is empty.{' '}
            <Link to="/products" className="underline">Browse products</Link>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3">
                    {item.product?.images?.[0]?.url && (
                      <img src={item.product.images[0].url} alt={item.product?.name} className="w-10 h-10 rounded object-cover" />
                    )}
                    <div>
                      <div className="font-medium">{item.product?.name}</div>
                      <div className="text-slate-500 dark:text-slate-400">Qty: {item.quantity}</div>
                    </div>
                  </div>
                  <div className="font-medium">{formatPrice(Number(item.unitPrice) * item.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </>
        )}
      </div>

      {/* Addresses */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-medium">Shipping Address</div>
          {addresses.length > 0 ? (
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
          ) : (
            <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">No addresses yet. Add one below.</div>
          )}
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="font-medium">Billing Address</div>
          {addresses.length > 0 ? (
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
          ) : (
            <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">No addresses yet. Add one below.</div>
          )}
        </div>
      </div>

      {/* Add Address */}
      {!showAddrForm ? (
        <button
          type="button"
          onClick={() => setShowAddrForm(true)}
          className="mt-4 text-sm underline text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          + Add a new address
        </button>
      ) : (
        <form onSubmit={saveAddress} className="mt-4 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="font-medium text-sm">New Address</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Label (e.g. Home, Office)"
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
            />
            <input
              placeholder="Address Line 1 *"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
              required
            />
            <input
              placeholder="Address Line 2"
              value={newAddr.line2}
              onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
            />
            <input
              placeholder="City *"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
              required
            />
            <input
              placeholder="State *"
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
              required
            />
            <input
              placeholder="Postal Code *"
              value={newAddr.postalCode}
              onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
              required
            />
            <input
              placeholder="Country *"
              value={newAddr.country}
              onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })}
              className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm"
              required
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm">
              Save Address
            </button>
            <button type="button" onClick={() => { setShowAddrForm(false); setNewAddr(emptyAddr); }} className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-800 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Place Order */}
      <button
        type="button"
        onClick={placeOrder}
        disabled={placing || !cartItems.length}
        className="mt-6 w-full px-4 py-3 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {placing ? 'Placing Order...' : 'Place Order & Pay'}
      </button>
    </div>
  );
}
