import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../redux/slices/productsSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function HomePage() {
  const dispatch = useDispatch();
  const { list, status } = useSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchProducts({ featured: true, limit: 8 }));
  }, [dispatch]);

  const items = list.items || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-8">
        <div className="max-w-2xl">
          <div className="text-sm text-slate-600 dark:text-slate-300">Modern, fast, and secure</div>
          <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight">Shop the latest products with confidence.</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Browse featured items, search and filter products, manage your cart and wishlist, and checkout with Stripe.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/products"
              className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
            >
              Browse Products
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-800 text-sm hover:bg-white/60 dark:hover:bg-slate-950"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold">Featured</h2>
          <Link to="/products" className="text-sm text-slate-600 dark:text-slate-300 hover:underline">
            View all
          </Link>
        </div>

        {status === 'loading' ? (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
