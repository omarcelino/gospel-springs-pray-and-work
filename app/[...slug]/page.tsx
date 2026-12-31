import { notFound } from 'next/navigation';
import { PLACEHOLDER_ROUTES } from '@/lib/site';
import { PageIntro } from '@/components/Placeholder';

// Only routes listed in PLACEHOLDER_ROUTES render; anything else is a real 404.
export function generateStaticParams() {
  return PLACEHOLDER_ROUTES.map(route => ({ slug: route.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  return params.then(({ slug }) => {
    const route = PLACEHOLDER_ROUTES.find(r => r.slug.join('/') === slug.join('/'));
    return { title: route?.title ?? 'Page not found' };
  });
}

export default async function PlaceholderPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const route = PLACEHOLDER_ROUTES.find(r => r.slug.join('/') === slug.join('/'));
  if (!route) notFound();
  return <PageIntro title={route.title} note="This page is part of the church website plan and will be built next. Content will be supplied by the church." />;
}
