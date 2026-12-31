import type { Metadata } from 'next';
import { PageIntro } from '@/components/Placeholder';
import { GIVING_READY } from '@/lib/giving';

export const metadata: Metadata = {
  title: 'Give / Get Involved',
  alternates: { canonical: '/giving' },
};

export default function GivingPage() {
  // Giving stays a placeholder until GIVING_READY is switched on and the church details are verified.
  if (!GIVING_READY) {
    return <PageIntro title="Give / Get Involved" note="Giving details will be published once the church has confirmed them. Thank you for your patience." />;
  }
  return <PageIntro title="Give / Get Involved" note="Giving options are being prepared." />;
}
