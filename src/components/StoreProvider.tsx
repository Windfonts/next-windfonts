'use client';

import { setupListeners } from '@reduxjs/toolkit/query';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { persistStore } from 'redux-persist';
import { AppStore, makeStore } from '@/store';

interface Props {
  readonly children: ReactNode;
}
const store = makeStore();
export const StoreProvider = ({ children }: Props) => {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = store;
    persistStore(store);
  }
  useEffect(() => {
    if (storeRef.current != null) {
      const unsubscribe = setupListeners(storeRef.current.dispatch);
      return unsubscribe;
    }
    return () => {};
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
};
