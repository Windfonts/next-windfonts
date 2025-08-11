import { ReactNode } from 'react';
import { StoreProvider } from '@/components/StoreProvider';
import Layout from '@/components/Layout';

export default function LayoutPage({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <Layout>{children}</Layout>
    </StoreProvider>
  );
}
