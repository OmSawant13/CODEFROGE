import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearSession, setSession } from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import { configureAxiosAuth } from '../api/axiosClient';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
  },
});

configureAxiosAuth({
  getToken: () => store.getState().auth.accessToken,
  onRefreshed: (payload) => store.dispatch(setSession(payload)),
  onLogout: () => store.dispatch(clearSession()),
});
