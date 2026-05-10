import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectAuthUser } from '../redux/slices/authSlice.js';
import { toggleTheme } from '../utils/theme.js';

export default function Navbar() {
  const user = useSelector(selectAuthUser);
  const cartCount = useSelector((s) => s.cart.cart?.items?.length || 0);
  const wishlistCount = useSelector((s) => s.wishlist.wishlist?.items?.length || 0);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function onLogout() {
    dispatch(logout());
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `text-sm px-3 py-2 rounded-md ${isActive ? 'bg-slate-100 dark:bg-slate-900' : 'hover:bg-slate-100 dark:hover:bg-slate-900'}`;

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold tracking-tight">
          E-Commerce
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/products" className={linkClass}>
            Products
          </NavLink>
          {user && (
            <>
              <NavLink to="/cart" className={linkClass}>
                Cart ({cartCount})
              </NavLink>
              <NavLink to="/wishlist" className={linkClass}>
                Wishlist ({wishlistCount})
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
            </>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleTheme()}
            className="text-sm px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            Theme
          </button>
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="text-sm px-3 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="text-sm px-3 py-2 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
