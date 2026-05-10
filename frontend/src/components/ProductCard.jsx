import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product }) {
  const img = product.images?.[0]?.url;
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700"
    >
      <div className="aspect-square bg-slate-100 dark:bg-slate-900 overflow-hidden">
        {img ? (
          <img src={img} alt={product.name} className="h-full w-full object-cover group-hover:scale-[1.02] transition" />
        ) : (
          <div className="h-full w-full" />
        )}
      </div>
      <div className="p-4">
        <div className="font-medium truncate">{product.name}</div>
        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">
          {product.description}
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <div className="font-semibold">{formatPrice(product.price)}</div>
          {product.compareAtPrice && (
            <div className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</div>
          )}
        </div>
      </div>
    </Link>
  );
}
