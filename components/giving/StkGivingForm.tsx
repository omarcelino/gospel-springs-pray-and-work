'use client';

import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { palette } from '@/lib/palette';

type Status = 'idle' | 'sending' | 'check-phone' | 'paid' | 'cancelled' | 'timeout' | 'not-confirmed' | 'refused';
const messages: Record<Exclude<Status, 'idle' | 'sending' | 'refused'>, string> = {
  'check-phone': 'Check your phone for the M-Pesa prompt. Approve it there with your PIN. Do not enter your PIN on this website.',
  paid: 'Payment confirmed. Thank you for supporting Gospel Springs Kitale.',
  cancelled: 'The M-Pesa request was cancelled. You can start a new request if you still want to give.',
  timeout: 'M-Pesa could not reach your phone in time. Check your phone and try again if you still want to give.',
  'not-confirmed': "We couldn't confirm this yet. Check your M-Pesa messages before trying again.",
};

export default function StkGivingForm({ minAmount, maxAmount }: { minAmount: number; maxAmount: number }) {
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [refusal, setRefusal] = useState('');
  const inFlight = useRef(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus('sending');
    try {
      const response = await fetch('/api/mpesa/stk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, amount }),
      });
      // No prompt was sent in these cases, so say why instead of "we couldn't confirm this".
      if ([400, 403, 404, 429, 503].includes(response.status)) {
        const problem = await response.json().catch(() => null) as { error?: unknown } | null;
        setRefusal(typeof problem?.error === 'string' ? problem.error : 'Giving is temporarily unavailable. Please try again later.');
        setStatus('refused');
        return;
      }
      if (!response.ok) throw new Error('The request was not accepted.');
      const data = await response.json() as { checkoutRequestId?: string };
      if (!data.checkoutRequestId) throw new Error('The request was not accepted.');
      setStatus('check-phone');

      const deadline = Date.now() + 180_000;
      while (Date.now() < deadline) {
        await new Promise(resolve => window.setTimeout(resolve, 3000));
        if (Date.now() >= deadline) break;
        try {
          const check = await fetch('/api/mpesa/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ checkoutRequestId: data.checkoutRequestId }),
          });
          if (!check.ok) continue;
          const result = await check.json() as { status?: string };
          if (result.status === 'paid' || result.status === 'cancelled' || result.status === 'timeout') {
            setStatus(result.status);
            return;
          }
        } catch {
          // A transient status check is not evidence of success or failure.
        }
      }
      setStatus('not-confirmed');
    } catch {
      setStatus('not-confirmed');
    } finally {
      inFlight.current = false;
    }
  }

  const busy = status === 'sending' || status === 'check-phone';

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography component="h2" variant="h4" sx={{ color: palette.navy }}>M-Pesa phone prompt</Typography>
        <Typography sx={{ color: '#4d4b57' }}>
          Enter your number and amount. M-Pesa will send a payment prompt to your phone. You approve it on your phone with your M-Pesa PIN; this site never asks for or receives your PIN.
        </Typography>
      </Stack>
      <Stack component="form" onSubmit={submit} spacing={2} sx={{ maxWidth: 520 }} aria-label="M-Pesa phone prompt form">
        <TextField
          label="M-Pesa phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={event => setPhone(event.target.value)}
          helperText="Use 07…, 01…, +254… or 254…"
          disabled={busy}
          inputProps={{ inputMode: 'tel', maxLength: 18 }}
        />
        <TextField
          label="Amount in KSh"
          name="amount"
          type="number"
          required
          value={amount}
          onChange={event => setAmount(event.target.value)}
          helperText={`Whole shillings, from KSh ${minAmount.toLocaleString('en-KE')} to KSh ${maxAmount.toLocaleString('en-KE')}.`}
          disabled={busy}
          inputProps={{ min: minAmount, max: maxAmount, step: 1, inputMode: 'numeric' }}
        />
        <Button type="submit" variant="contained" color="secondary" disabled={busy} sx={{ alignSelf: 'flex-start', minWidth: 190 }}>
          {status === 'sending' ? 'Sending request…' : status === 'check-phone' ? 'Waiting for confirmation…' : 'Send M-Pesa prompt'}
        </Button>
        {status !== 'idle' && status !== 'sending' && (
          <Alert severity={status === 'paid' ? 'success' : status === 'check-phone' ? 'info' : status === 'not-confirmed' || status === 'refused' ? 'warning' : 'info'} role="status" aria-live="polite">
            {status === 'refused' ? refusal : messages[status]}
          </Alert>
        )}
      </Stack>
    </Box>
  );
}
