import type { Metadata } from 'next';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { PageIntro } from '@/components/Placeholder';
import ManualGivingMethod from '@/components/giving/ManualGivingMethod';
import StkGivingForm from '@/components/giving/StkGivingForm';
import { GIVING_READY, availableManualMethods } from '@/lib/giving';
import { getGivingBackend } from '@/lib/mpesa/backend';
import { palette } from '@/lib/palette';

export const metadata: Metadata = {
  title: 'Give / Get Involved',
  description: 'Ways to give to Gospel Springs Kitale.',
  alternates: { canonical: '/giving' },
};

// Rendered per request so the strict script policy in middleware.ts can use a fresh nonce.
export const dynamic = 'force-dynamic';

export default function GivingPage() {
  if (!GIVING_READY) {
    return <PageIntro title="Give / Get Involved" note="Giving details will be published once the church has confirmed them. Thank you for your patience." />;
  }

  const methods = availableManualMethods();
  const stk = getGivingBackend()?.config;

  return (
    <Box sx={{ py: { xs: 5, md: 9 }, bgcolor: palette.cream }}>
      <Container maxWidth="md">
        <Stack spacing={2} sx={{ mb: 4 }}>
          <Typography variant="overline" sx={{ color: palette.purple, letterSpacing: '.18em', fontWeight: 700 }}>
            GOSPEL SPRINGS KITALE
          </Typography>
          <Typography component="h1" variant="h2" sx={{ color: palette.navy, fontSize: { xs: '2.35rem', md: '3.5rem' } }}>
            Give with a willing heart
          </Typography>
          <Typography sx={{ color: '#4d4b57', maxWidth: 680 }}>
            Thank you for supporting the work of Gospel Springs Kitale. Choose a verified manual option below or request a secure M-Pesa prompt.
          </Typography>
        </Stack>

        {methods.length > 0 && (
          <Stack spacing={2.5}>
            <Typography component="h2" variant="h4" sx={{ color: palette.navy }}>Manual M-Pesa</Typography>
            <Typography sx={{ color: '#4d4b57' }}>Check that the registered name shown here matches the recipient in M-Pesa before confirming.</Typography>
            {methods.map(method => <ManualGivingMethod key={method.kind} method={method} />)}
          </Stack>
        )}

        {stk && (
          <>
            {methods.length > 0 && <Divider sx={{ my: 5, borderColor: 'rgba(74,42,108,.18)' }} />}
            <StkGivingForm minAmount={stk.minAmount} maxAmount={stk.maxAmount} />
          </>
        )}

        {!methods.length && !stk && (
          <Alert severity="info" sx={{ mt: 3 }}>
            Giving setup is not complete yet. Please check back after the church confirms its M-Pesa details.
          </Alert>
        )}

        <Card variant="outlined" sx={{ mt: 5, borderColor: 'rgba(74,42,108,.2)', bgcolor: 'white' }}>
          <CardContent>
            <Typography component="h2" variant="h6" sx={{ color: palette.navy, mb: 1 }}>Your M-Pesa PIN stays private</Typography>
            <Typography variant="body2" sx={{ color: '#4d4b57' }}>
              Never share your M-Pesa PIN with anyone, including through this website. For a phone prompt, enter your PIN only on your own phone when M-Pesa asks you to approve the payment.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
