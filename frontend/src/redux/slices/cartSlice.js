import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { api } from '../../services/api.js';

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const { data } = await api.get('/cart');
  return data.cart;
});

export const addToCart = createAsyncThunk('cart/add', async (payload) => {
  const { data } = await api.post('/cart/items', payload);
  return data.cart;
});

export const updateCartItem = createAsyncThunk('cart/updateItem', async ({ id, quantity }) => {
  const { data } = await api.patch(`/cart/items/${id}`, { quantity });
  return data.cart;
});

export const removeCartItem = createAsyncThunk('cart/removeItem', async (id) => {
  const { data } = await api.delete(`/cart/items/${id}`);
  return data.cart;
});

const slice = createSlice({
  name: 'cart',
  initialState: { cart: null, status: 'idle' },
  reducers: {
    clearCartState(state) {
      state.cart = null;
      state.status = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.cart = action.payload;
        toast.success('Added to cart');
      })
      .addCase(addToCart.rejected, (state, action) => {
        toast.error(action.error.message || 'Add to cart failed');
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.cart = action.payload;
      });
  }
});

export const { clearCartState } = slice.actions;
export default slice.reducer;
