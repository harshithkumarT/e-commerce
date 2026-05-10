import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeCartItem, updateCartItem } from '../redux/slices/cartSlice.js';
import { formatPrice } from '../utils/format.js';

export default function CartPage() {
  const cart = useSelector((s) => s.cart.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, i) => sum + Number(i.unitPrice) * i.quantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Cart</h1>
          <div className="text-sm text-slate-500 dark:text-slate-400">Review your items.</div>
        </div>
        <Link to="/products" className="text-sm underline">
          Continue shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 text-sm text-slate-500 dark:text-slate-400">Your cart is empty.</div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-4">
            {items.map((i) => (
              <div key={i.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex gap-4">
                <div className="h-20 w-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900 flex-shrink-0">
                  {i.product?.images?.[0]?.url ? (
                    <img src={i.product.images[0].url} alt={i.product.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{i.product?.name}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{formatPrice(i.unitPrice)}</div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={i.quantity}
                      onChange={(e) => dispatch(updateCartItem({ id: i.id, quantity: Number(e.target.value) }))}
                      className="w-24 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      onClick={() => dispatch(removeCartItem(i.id))}
                      className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 h-fit">
            <div className="font-semibold">Summary</div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <div className="text-slate-500 dark:text-slate-400">Subtotal</div>
              <div>{formatPrice(subtotal)}</div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-4 w-full px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
            >
              Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
