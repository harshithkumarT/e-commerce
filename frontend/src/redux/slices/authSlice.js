import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { api } from '../../services/api.js';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function loadAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

const initial = {
  ...loadAuth(),
  status: 'idle'
};

export const register = createAsyncThunk('auth/register', async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
});

export const login = createAsyncThunk('auth/login', async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
});

export const forgotPassword = createAsyncThunk('auth/forgotPassword', async (payload) => {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data;
});

export const resetPassword = createAsyncThunk('auth/resetPassword', async (payload) => {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
});

const slice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem(TOKEN_KEY, state.token);
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        toast.success('Account created');
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        toast.error(action.error.message || 'Registration failed');
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem(TOKEN_KEY, state.token);
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        toast.success('Welcome back');
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        toast.error(action.error.message || 'Login failed');
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        toast.success('If the email exists, a reset link was sent.');
        if (action.payload.resetUrl) {
          toast('Dev: reset URL returned in response');
        }
      })
      .addCase(resetPassword.fulfilled, () => {
        toast.success('Password reset successful');
      })
      .addCase(resetPassword.rejected, (state, action) => {
        toast.error(action.error.message || 'Reset failed');
      });
  }
});

export const { logout } = slice.actions;
export const selectAuth = (state) => state.auth;
export const selectAuthToken = (state) => state.auth.token;
export const selectAuthUser = (state) => state.auth.user;
export default slice.reducer;
