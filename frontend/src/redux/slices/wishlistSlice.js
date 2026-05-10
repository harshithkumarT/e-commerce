import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { api } from '../../services/api.js';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const { data } = await api.get('/wishlist');
  return data.wishlist;
});

export const addWishlist = createAsyncThunk('wishlist/add', async (productId) => {
  const { data } = await api.post('/wishlist', { productId });
  return data.wishlist;
});

export const removeWishlist = createAsyncThunk('wishlist/remove', async (productId) => {
  const { data } = await api.delete(`/wishlist/${productId}`);
  return data.wishlist;
});

const slice = createSlice({
  name: 'wishlist',
  initialState: { wishlist: null, status: 'idle' },
  reducers: {
    clearWishlistState(state) {
      state.wishlist = null;
      state.status = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload;
      })
      .addCase(addWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload;
        toast.success('Added to wishlist');
      })
      .addCase(removeWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload;
        toast.success('Removed from wishlist');
      });
  }
});

export const { clearWishlistState } = slice.actions;
export default slice.reducer;
