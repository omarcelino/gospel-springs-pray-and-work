'use client';

import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { PRAY_AND_WORK } from '@/lib/event';
import { palette } from '@/lib/palette';

type Status = { kind: 'counting'; days: number; hours: number; minutes: number; seconds: number } | { kind: 'live' | 'ended' };

const pad = (n: number) => String(n).padStart(2, '0');

export function getStatus(now: number, start: number, end: number): Status {
  if (now < start) {
    const remaining = start - now;
    return {
      kind: 'counting',
      days: Math.floor(remaining / 86_400_000),
      hours: Math.floor((remaining % 86_400_000) / 3_600_000),
      minutes: Math.floor((remaining % 3_600_000) / 60_000),
      seconds: Math.floor((remaining % 60_000) / 1000),
    };
  }
  return { kind: now >= end ? 'ended' : 'live' };
}

export default function Countdown() {
  const start = PRAY_AND_WORK.start.getTime();
  const end = PRAY_AND_WORK.end.getTime();
  // null until mounted so the server and first client render match.
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const tick = () => setStatus(getStatus(Date.now(), start, end));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [start, end]);

  if (status && status.kind !== 'counting') {
    return (
      <Typography role="status" sx={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: palette.purple, py: 2 }}>
        {status.kind === 'live' ? 'The gathering has begun. Welcome!' : 'Thank you for being part of the gathering!'}
      </Typography>
    );
  }

  const units: [string, string][] = status?.kind === 'counting'
    ? [[String(status.days), 'DAYS'], [pad(status.hours), 'HOURS'], [pad(status.minutes), 'MINUTES'], [pad(status.seconds), 'SECONDS']]
    : [['--', 'DAYS'], ['--', 'HOURS'], ['--', 'MINUTES'], ['--', 'SECONDS']];

  return (
    <Stack direction="row" spacing={{ xs: 1, sm: 2 }} aria-label="Time remaining" role="timer" sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
      {units.map(([value, label]) => (
        <Box key={label} sx={{ minWidth: { xs: 72, sm: 110 }, textAlign: 'center', p: 2, borderRadius: 3, bgcolor: palette.navy, color: palette.cream, border: '1px solid rgba(216,182,108,0.35)' }}>
          <Typography sx={{ fontFamily: 'var(--font-display)', fontSize: { xs: '2rem', sm: '2.6rem' }, fontWeight: 800, color: palette.gold, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
            {value}
          </Typography>
          <Typography variant="caption" sx={{ letterSpacing: '0.14em' }}>{label}</Typography>
        </Box>
      ))}
    </Stack>
  );
}
