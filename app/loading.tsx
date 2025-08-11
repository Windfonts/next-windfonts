import { Loader } from '@mantine/core';
import Layout from '@/components/StaticLayout';

export default function Loading() {
  return (
    <Layout>
      <div className="flex min-h-96 items-center justify-center">
        <Loader />
      </div>
    </Layout>
  );
}
