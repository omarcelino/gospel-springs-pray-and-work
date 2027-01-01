import Link from '@/components/NavLink';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { CHURCH_SITE_READY, NAV } from '@/lib/site';
import { palette } from '@/lib/palette';
import Brand from './Brand';

const columnHeading = { fontWeight: 700, letterSpacing: '0.14em', color: palette.gold, mb: 1.5 } as const;

export default function SiteFooter() {
  return (
    <Box component="footer" sx={{ bgcolor: palette.navy, color: palette.cream, mt: 10, pt: 8, pb: 4 }}>
      <Container maxWidth="lg">
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Brand footer />
            <Typography sx={{ mt: 2, color: '#c9c6d4', maxWidth: 360 }}>
              A church community in Kitale, Kenya. All are welcome.
            </Typography>
            {CHURCH_SITE_READY && <Stack spacing={1} sx={{ mt: 3, color: '#c9c6d4' }}>
              <Typography>Address: <Chip component="span" size="small" label="To be confirmed" sx={chipSx} /></Typography>
              <Typography>Phone / WhatsApp: <Chip component="span" size="small" label="To be confirmed" sx={chipSx} /></Typography>
              <Typography>Email: <Chip component="span" size="small" label="To be confirmed" sx={chipSx} /></Typography>
            </Stack>}
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Typography variant="overline" sx={columnHeading} component="h2">Explore</Typography>
            <Stack component="nav" aria-label="Footer navigation" spacing={1}>
              {NAV.map(item => (
                <Link key={item.href} href={item.href} style={{ color: '#e9e4f2', textDecoration: 'none' }}>
                  {item.label}
                </Link>
              ))}
            </Stack>
          </Grid>

          {CHURCH_SITE_READY && <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="overline" sx={columnHeading} component="h2">Stay updated</Typography>
            <Typography variant="body2" sx={{ color: '#c9c6d4', mb: 2 }}>
              Newsletter sign-up is not connected yet. A delivery service must be chosen first.
            </Typography>
            <Stack component="form" spacing={1.5} aria-label="Newsletter subscription (not yet connected)">
              <TextField size="small" type="email" label="Email address" disabled sx={darkField} />
              <Button type="submit" variant="contained" color="secondary" disabled>Subscribe</Button>
            </Stack>
          </Grid>}

          {CHURCH_SITE_READY && <Grid size={{ xs: 12, md: 3 }}>
            <Typography variant="overline" sx={columnHeading} component="h2">Policies</Typography>
            <Stack spacing={1}>
              <Link href="/privacy" style={{ color: '#e9e4f2' }}>Privacy policy</Link>
              <Link href="/terms" style={{ color: '#e9e4f2' }}>Terms &amp; conditions</Link>
            </Stack>
          </Grid>}
        </Grid>

        <Divider sx={{ borderColor: 'rgba(216,182,108,0.25)', my: 4 }} />
        <Typography variant="body2" sx={{ color: '#a9a6b8' }}>
          © 2027 Gospel Springs Kitale. All are welcome.
        </Typography>
      </Container>
    </Box>
  );
}

const chipSx = { ml: 1, color: palette.navy, bgcolor: palette.gold, fontWeight: 600 } as const;
const darkField = {
  '& .MuiInputBase-root': { color: palette.cream, bgcolor: 'rgba(255,255,255,0.06)' },
  '& .MuiInputLabel-root': { color: '#c9c6d4' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(216,182,108,0.35)' },
} as const;
