import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { api } from '../../services/api.js';

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (params) => {
  const { data } = await api.get('/products', { params });
  return data;
});

export const fetchProductBySlug = createAsyncThunk('products/fetchProductBySlug', async (slug) => {
  const { data } = await api.get(`/products/slug/${slug}`);
  return data.item;
});

const slice = createSlice({
  name: 'products',
  initialState: {
    list: { items: [], page: 1, totalPages: 1, total: 0, limit: 12 },
    current: null,
    status: 'idle'
  },
  reducers: {
    clearCurrent(state) {
      state.current = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        toast.error(action.error.message || 'Failed to load products');
      })
      .addCase(fetchProductBySlug.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.status = 'failed';
        toast.error(action.error.message || 'Failed to load product');
      });
  }
});

export const { clearCurrent } = slice.actions;
export default slice.reducer;
