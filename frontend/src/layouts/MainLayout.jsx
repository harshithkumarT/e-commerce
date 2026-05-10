import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { selectAuthUser } from '../redux/slices/authSlice.js';
import { fetchCart } from '../redux/slices/cartSlice.js';
import { fetchWishlist } from '../redux/slices/wishlistSlice.js';

export default function MainLayout() {
  const dispatch = useDispatch();
  const user = useSelector(selectAuthUser);

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }
  }, [dispatch, user]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
