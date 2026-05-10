import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { api } from '../../services/api.js';

export const checkout = createAsyncThunk('orders/checkout', async (payload) => {
  const { data } = await api.post('/orders/checkout', payload);
  return data.order;
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMine', async () => {
  const { data } = await api.get('/orders/mine');
  return data.items;
});

export const fetchOrder = createAsyncThunk('orders/fetchOne', async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data.item;
});

export const createStripeSession = createAsyncThunk('orders/createStripeSession', async (orderId) => {
  const { data } = await api.post('/payments/stripe/create-checkout-session', { orderId });
  return data;
});

const slice = createSlice({
  name: 'orders',
  initialState: { items: [], current: null, status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkout.fulfilled, (state, action) => {
        state.current = action.payload;
        toast.success('Order created');
      })
      .addCase(checkout.rejected, (state, action) => {
        toast.error(action.error.message || 'Checkout failed');
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(createStripeSession.fulfilled, (state, action) => {
        if (action.payload.url) {
          window.location.href = action.payload.url;
        }
      })
      .addCase(createStripeSession.rejected, (state, action) => {
        toast.error(action.error.message || 'Payment session failed');
      });
  }
});

export default slice.reducer;
