import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api.js';

export const fetchAdminStats = createAsyncThunk('admin/stats', async () => {
  const { data } = await api.get('/admin/stats');
  return data.item;
});

export const fetchAdminUsers = createAsyncThunk('admin/users', async (params) => {
  const { data } = await api.get('/admin/users', { params });
  return data;
});

export const fetchAdminOrders = createAsyncThunk('admin/orders', async (params) => {
  const { data } = await api.get('/admin/orders', { params });
  return data;
});

export const fetchAdminProducts = createAsyncThunk('admin/products', async (params) => {
  const { data } = await api.get('/products/admin/list', { params });
  return data;
});

export const adminCreateProduct = createAsyncThunk('admin/createProduct', async (payload) => {
  const { data } = await api.post('/products', payload);
  return data.item;
});

export const adminUpdateProduct = createAsyncThunk('admin/updateProduct', async ({ id, ...payload }) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data.item;
});

export const adminDeleteProduct = createAsyncThunk('admin/deleteProduct', async (id) => {
  await api.delete(`/products/${id}`);
  return id;
});

export const adminUploadImage = createAsyncThunk('admin/uploadImage', async ({ productId, file, alt, isPrimary }) => {
  const formData = new FormData();
  formData.append('image', file);
  if (alt) formData.append('alt', alt);
  if (isPrimary) formData.append('isPrimary', 'true');
  const { data } = await api.post(`/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data.image;
});

export const adminAddVariant = createAsyncThunk('admin/addVariant', async ({ productId, ...payload }) => {
  const { data } = await api.post(`/products/${productId}/variants`, payload);
  return data.variant;
});

const slice = createSlice({
  name: 'admin',
  initialState: { stats: null, users: null, orders: null, products: null, status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.products = action.payload;
      })
      .addCase(adminCreateProduct.fulfilled, (state, action) => {
        state.products = state.products
          ? { ...state.products, items: [action.payload, ...(state.products.items || [])] }
          : state.products;
      })
      .addCase(adminDeleteProduct.fulfilled, (state, action) => {
        if (state.products?.items) {
          state.products.items = state.products.items.filter((p) => p.id !== action.payload);
        }
      });
  }
});

export default slice.reducer;
