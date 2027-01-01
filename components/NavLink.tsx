'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';

// A policy belongs to the loaded document, so a client-side move to /giving would keep the
// previous page's looser one. A plain link loads the page afresh with its strict policy.
export default function NavLink(props: ComponentProps<typeof Link>) {
  if (props.href !== '/giving') return <Link {...props} />;
  const { href, prefetch, replace, scroll, shallow, passHref, legacyBehavior, locale, onNavigate, as, ...rest } = props;
  return <a href="/giving" {...rest} />;
}
