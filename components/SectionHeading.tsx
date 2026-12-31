import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { palette } from '@/lib/palette';

export default function SectionHeading({ kicker, title, accent, intro, align = 'left' }: {
  kicker: string;
  title: string;
  accent?: string;
  intro?: string;
  align?: 'left' | 'center';
}) {
  return (
    <Stack spacing={1.5} sx={{ textAlign: align, alignItems: align === 'center' ? 'center' : 'flex-start', mb: 5, maxWidth: 720, mx: align === 'center' ? 'auto' : undefined }}>
      <Typography variant="overline" sx={{ color: palette.goldDeep }}>{kicker}</Typography>
      <Typography variant="h2" component="h2" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, lineHeight: 1.15 }}>
        {title}
        {accent && (
          <>
            <br />
            <Box component="em" sx={{ color: palette.purple, fontStyle: 'italic' }}>{accent}</Box>
          </>
        )}
      </Typography>
      {intro && <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>{intro}</Typography>}
    </Stack>
  );
}


