import 'styles/prism.css';
import 'katex/dist/katex.css';
import { MDXLayoutRenderer } from 'pliny/mdx-components';
import { sortPosts, allCoreContent } from 'pliny/utils/contentlayer';
import { allDocs } from 'contentlayer/generated';
import type { Docs } from 'contentlayer/generated';
import { notFound, redirect } from 'next/navigation';
import { components } from '@/components/MdxComponents';

export default async function Page({ params }: { params: { slug: string[] } }) {
  const slug = params.slug.join('/');
  if (slug === 'api') {
    redirect('api/font-list');
  }
  const sortedCoreContents = allCoreContent(sortPosts(allDocs));
  const postIndex = sortedCoreContents.findIndex((p) => p.slug === slug);
  if (postIndex === -1) {
    return notFound();
  }
  const post = allDocs.find((p) => p.slug === slug) as Docs;

  return <MDXLayoutRenderer code={post.body.code} components={components} />;
}
