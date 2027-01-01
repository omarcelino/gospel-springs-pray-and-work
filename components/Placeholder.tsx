import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { palette } from '@/lib/palette';

// Visibly labelled placeholder for content the church has not supplied yet.
export function ToConfirm({ children }: { children: string }) {
  return (
    <Chip
      component="span"
      size="small"
      label={children}
      sx={{ bgcolor: 'rgba(216,182,108,0.25)', color: palette.goldDeep, fontWeight: 700, border: `1px dashed ${palette.goldDeep}`, height: 'auto', py: 0.25, '& .MuiChip-label': { whiteSpace: 'normal' } }}
    />
  );
}

export function ImagePlaceholder({ label, ratio = '4 / 3' }: { label: string; ratio?: string }) {
  return (
    <Box
      role="img"
      aria-label={`${label} (placeholder image)`}
      sx={{
        aspectRatio: ratio,
        width: '100%',
        borderRadius: 3,
        display: 'grid',
        placeItems: 'center',
        background: `linear-gradient(135deg, ${palette.purple} 0%, ${palette.navySurface} 100%)`,
        color: palette.cream,
        textAlign: 'center',
        p: 3,
      }}
    >
      <Typography variant="body2" sx={{ letterSpacing: '0.12em', opacity: 0.85 }}>
        PHOTO PLACEHOLDER<br />{label}
      </Typography>
    </Box>
  );
}

export function PageIntro({ title, note }: { title: string; note: string }) {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 8, md: 12 } }}>
      <Stack spacing={2}>
        <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2.4rem', md: '3.2rem' } }}>{title}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '1.1rem' }}>{note}</Typography>
        <ToConfirm>Content in preparation</ToConfirm>
      </Stack>
    </Container>
  );
}
