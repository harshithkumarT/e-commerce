import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';

import { fetchProducts } from '../redux/slices/productsSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function ProductsPage() {
  const dispatch = useDispatch();
  const categories = useSelector((s) => s.categories.items);
  const { list, status } = useSelector((s) => s.products);
  const [sp, setSp] = useSearchParams();

  const [q, setQ] = useState(sp.get('q') || '');
  const [category, setCategory] = useState(sp.get('category') || '');
  const [sort, setSort] = useState(sp.get('sort') || 'newest');
  const [minPrice, setMinPrice] = useState(sp.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(sp.get('maxPrice') || '');
  const [inStock, setInStock] = useState(sp.get('inStock') === 'true');

  const params = useMemo(() => {
    const p = {
      q: sp.get('q') || undefined,
      category: sp.get('category') || undefined,
      minPrice: sp.get('minPrice') || undefined,
      maxPrice: sp.get('maxPrice') || undefined,
      inStock: sp.get('inStock') ? sp.get('inStock') === 'true' : undefined,
      sort: sp.get('sort') || undefined,
      page: Number(sp.get('page') || 1),
      limit: 12
    };
    return p;
  }, [sp]);

  useEffect(() => {
    dispatch(fetchProducts(params));
  }, [dispatch, params]);

  function applyFilters(e) {
    e.preventDefault();
    const next = {};
    if (q.trim()) next.q = q.trim();
    if (category) next.category = category;
    if (minPrice) next.minPrice = minPrice;
    if (maxPrice) next.maxPrice = maxPrice;
    if (inStock) next.inStock = 'true';
    if (sort) next.sort = sort;
    setSp(next);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <div className="text-sm text-slate-500 dark:text-slate-400">Search, filter, and sort the catalog.</div>
        </div>
      </div>

      <form onSubmit={applyFilters} className="mt-6 grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products..."
          className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Min price"
          className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        />
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price"
          className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: Low → High</option>
          <option value="priceDesc">Price: High → Low</option>
          <option value="nameAsc">Name: A → Z</option>
          <option value="nameDesc">Name: Z → A</option>
        </select>
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            In stock
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
          >
            Apply
          </button>
        </div>
      </form>

      {status === 'loading' ? (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {(list.items || []).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-8 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
            <div>
              Page {list.page} of {list.totalPages} ({list.total} items)
            </div>
          </div>
        </>
      )}
    </div>
  );
}
