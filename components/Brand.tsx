import Link from 'next/link';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { palette } from '@/lib/palette';

// Text mark only: no logo is supplied yet. Replace with the church logo when available.
export default function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Box
      component={Link}
      href="/"
      aria-label="Gospel Springs Kitale home"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none' }}
    >
      <Box aria-hidden sx={{ color: palette.gold, fontSize: footer ? 26 : 22, lineHeight: 1 }}>✦</Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <Typography component="span" sx={{ fontWeight: 800, letterSpacing: '0.12em', fontSize: footer ? '1.1rem' : '0.95rem' }}>
          GOSPEL SPRINGS
        </Typography>
        <Typography component="span" sx={{ letterSpacing: '0.38em', fontSize: '0.7rem', color: palette.gold }}>
          KITALE
        </Typography>
      </Box>
    </Box>
  );
}
