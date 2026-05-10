import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import productsReducer from './slices/productsSlice.js';
import cartReducer from './slices/cartSlice.js';
import wishlistReducer from './slices/wishlistSlice.js';
import categoriesReducer from './slices/categoriesSlice.js';
import ordersReducer from './slices/ordersSlice.js';
import adminReducer from './slices/adminSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    categories: categoriesReducer,
    orders: ordersReducer,
    admin: adminReducer
  }
});
