import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';

import { fetchProductBySlug } from '../redux/slices/productsSlice.js';
import { addToCart } from '../redux/slices/cartSlice.js';
import { addWishlist, removeWishlist } from '../redux/slices/wishlistSlice.js';
import { selectAuthUser } from '../redux/slices/authSlice.js';
import { api } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import Loader from '../components/Loader.jsx';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { current, status } = useSelector((s) => s.products);
  const user = useSelector(selectAuthUser);
  const wishlist = useSelector((s) => s.wishlist.wishlist);

  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const inWishlist = useMemo(() => {
    const items = wishlist?.items || [];
    return items.some((i) => i.productId === current?.id);
  }, [wishlist, current]);

  useEffect(() => {
    dispatch(fetchProductBySlug(slug));
  }, [dispatch, slug]);

  useEffect(() => {
    async function load() {
      if (!current?.id) return;
      const { data } = await api.get(`/reviews/product/${current.id}`);
      setReviews(data.items || []);
    }
    load();
  }, [current?.id]);

  async function submitReview(e) {
    e.preventDefault();
    if (!user) {
      toast.error('Login to review');
      return;
    }
    const { data } = await api.post('/reviews', {
      productId: current.id,
      rating: reviewRating,
      comment: reviewText
    });
    setReviews([data.item, ...reviews]);
    setReviewText('');
    toast.success('Review submitted');
  }

  if (status === 'loading' && !current) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <Loader />
      </div>
    );
  }

  if (!current) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-sm text-slate-500 dark:text-slate-400">Product not found.</div>
        <Link to="/products" className="text-sm underline">
          Back to products
        </Link>
      </div>
    );
  }

  const img = current.images?.[0]?.url;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          {img ? <img src={img} alt={current.name} className="w-full h-full object-cover" /> : <div className="aspect-square" />}
        </div>
        <div>
          <div className="text-sm text-slate-500 dark:text-slate-400">{current.category?.name}</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{current.name}</h1>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="text-2xl font-semibold">{formatPrice(current.price)}</div>
            {current.compareAtPrice && (
              <div className="text-sm text-slate-400 line-through">{formatPrice(current.compareAtPrice)}</div>
            )}
          </div>
          <p className="mt-4 text-slate-600 dark:text-slate-300">{current.description}</p>

          {current.variants?.length ? (
            <div className="mt-6">
              <div className="text-sm font-medium">Variant</div>
              <select
                value={variantId}
                onChange={(e) => setVariantId(e.target.value)}
                className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
              >
                <option value="">Default</option>
                {current.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {(v.size || '—') + ' / ' + (v.color || '—')} (stock: {v.stock})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="mt-6 grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3 items-end">
            <div>
              <div className="text-sm font-medium">Qty</div>
              <input
                type="number"
                value={qty}
                min={1}
                max={50}
                onChange={(e) => setQty(Number(e.target.value))}
                className="mt-2 w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    toast.error('Please log in to add to cart');
                    navigate('/login', { state: { from: location.pathname } });
                    return;
                  }
                  dispatch(addToCart({ productId: current.id, variantId: variantId || null, quantity: qty }));
                }}
                className="flex-1 px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!user) return toast.error('Login to use wishlist');
                  if (inWishlist) dispatch(removeWishlist(current.id));
                  else dispatch(addWishlist(current.id));
                }}
                className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-800 text-sm"
              >
                {inWishlist ? 'Wishlisted' : 'Wishlist'}
              </button>
            </div>
          </div>

          <div className="mt-6 text-sm text-slate-500 dark:text-slate-400">Stock: {current.stock}</div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Reviews</h2>
        <form onSubmit={submitReview} className="mt-4 grid grid-cols-1 md:grid-cols-[160px_1fr_140px] gap-3">
          <select
            value={reviewRating}
            onChange={(e) => setReviewRating(Number(e.target.value))}
            className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} stars
              </option>
            ))}
          </select>
          <input
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Write a review..."
            className="px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-sm"
          >
            Submit
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {reviews.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400">No reviews yet.</div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm font-medium">{r.user?.name || 'User'}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{r.rating} / 5</div>
                </div>
                {r.comment && <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">{r.comment}</div>}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
