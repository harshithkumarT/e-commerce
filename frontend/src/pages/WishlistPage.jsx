import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist, removeWishlist } from '../redux/slices/wishlistSlice.js';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlist = useSelector((s) => s.wishlist.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const items = wishlist?.items || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold">Wishlist</h1>
      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <div className="text-sm text-slate-500 dark:text-slate-400">No items yet.</div>
        ) : (
          items.map((i) => (
            <div key={i.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <Link to={`/products/${i.product.slug}`} className="font-medium hover:underline">
                  {i.product.name}
                </Link>
                <div className="text-sm text-slate-500 dark:text-slate-400">{formatPrice(i.product.price)}</div>
              </div>
              <button
                type="button"
                onClick={() => dispatch(removeWishlist(i.productId))}
                className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
