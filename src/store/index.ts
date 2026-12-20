import { configureStore } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import { enterpriseApi } from '../api/enterprise';
const resetIdentityCache: Middleware = api => next => action => {
  const previousUser = (api.getState() as { auth: { user: { id: string } | null } }).auth.user?.id;
  const result = next(action);
  if ((api.getState() as { auth: { user: { id: string } | null } }).auth.user?.id !== previousUser) api.dispatch(enterpriseApi.util.resetApiState());
  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [enterpriseApi.reducerPath]: enterpriseApi.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(resetIdentityCache, enterpriseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
