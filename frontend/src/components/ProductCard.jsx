import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/slices/cartSlice.js';
import { selectAuthUser } from '../redux/slices/authSlice.js';
import toast from 'react-hot-toast';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectAuthUser);
  const img = product.images?.[0]?.url;

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevent navigating to product detail page when clicking the button
    if (!user) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    try {
      await dispatch(addToCart({ productId: product.id, quantity: 1 })).unwrap();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err?.message || 'Failed to add to cart');
    }
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col justify-between border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700 h-full"
    >
      <div>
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
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <div className="font-semibold">{formatPrice(product.price)}</div>
            {product.compareAtPrice && (
              <div className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</div>
            )}
          </div>
          <button 
            onClick={handleAddToCart}
            className="px-3 py-1.5 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium rounded hover:opacity-90 transition-opacity"
          >
            Add to Cart
          </button>
        </div>
      </div>
      </div>
    </Link>
  );
}
