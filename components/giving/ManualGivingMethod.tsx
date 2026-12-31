'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import type { ManualMethod } from '@/lib/giving';
import { palette } from '@/lib/palette';

const steps: Record<ManualMethod['kind'], string[]> = {
  till: ['Open M-Pesa and choose Lipa na M-Pesa.', 'Choose Buy Goods and Services, then enter the Till number.', 'Enter the amount, check the registered name, and confirm.'],
  paybill: ['Open M-Pesa and choose Lipa na M-Pesa.', 'Choose Paybill, then enter the Paybill number.', 'Enter the account reference shown, enter the amount, check the registered name, and confirm.'],
  'send-money': ['Open M-Pesa and choose Send Money.', 'Enter the phone number shown.', 'Check the recipient name and amount before confirming.'],
};

export default function ManualGivingMethod({ method }: { method: ManualMethod }) {
  const [copied, setCopied] = useState(false);
  const isPaybill = method.kind === 'paybill';
  const code = isPaybill && method.account ? `${method.number} · Account ${method.account}` : method.number;

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(method.number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card variant="outlined" sx={{ borderColor: 'rgba(74,42,108,.22)', bgcolor: 'white' }}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={1.5}>
            <BoxText title={method.label} code={code} registeredName={method.registeredName} />
            <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={copyNumber} aria-label={`Copy ${method.label} number`} sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}>
              {copied ? 'Copied' : 'Copy number'}
            </Button>
          </Stack>
          <Stack component="ol" spacing={0.5} sx={{ color: '#4d4b57', pl: 2.5, mb: 0 }}>
            {steps[method.kind].map(step => <Typography component="li" variant="body2" key={step}>{step}</Typography>)}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

function BoxText({ title, code, registeredName }: { title: string; code: string; registeredName: string }) {
  return (
    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
      <Typography variant="overline" sx={{ color: palette.purple, fontWeight: 700, letterSpacing: '.12em' }}>{title}</Typography>
      <Typography variant="h6" sx={{ color: palette.navy, overflowWrap: 'anywhere' }}>{code}</Typography>
      <Typography variant="body2" sx={{ color: '#4d4b57' }}>Registered name: <strong>{registeredName}</strong></Typography>
    </Stack>
  );
}
