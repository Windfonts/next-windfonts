import type { Action, ThunkAction } from '@reduxjs/toolkit';
import { combineSlices, configureStore } from '@reduxjs/toolkit';
import { CookieStorage } from 'redux-persist-cookie-storage';
import Cookies from 'js-cookie';
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer } from 'redux-persist';
import { counterSlice } from './features/counterSlice';

const rootPersistConfig = {
  key: 'root',
  storage: new CookieStorage(Cookies, {
    expiration: {
      default: 60 * 60, // Cookies expire after one-day
    },
  }),
};
const rootReducer = persistReducer(rootPersistConfig, combineSlices(counterSlice));

export function makeStore() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });
  return store;
}

export type RootState = Partial<ReturnType<typeof rootReducer>>;

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<ThunkReturnType = void> = ThunkAction<
  ThunkReturnType,
  RootState,
  unknown,
  Action
>;
