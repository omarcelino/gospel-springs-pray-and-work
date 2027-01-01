import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForward';
import DirectionsIcon from '@mui/icons-material/Directions';
import PlaceIcon from '@mui/icons-material/Place';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StarIcon from '@mui/icons-material/AutoAwesome';
import Countdown from '@/components/Countdown';
import AddToCalendarButton from '@/components/AddToCalendarButton';
import Directions from '@/components/Directions';
import SectionHeading from '@/components/SectionHeading';
import { PRAY_AND_WORK } from '@/lib/event';
import { CHURCH_SITE_READY, DIRECTIONS, SITE } from '@/lib/site';
import { palette } from '@/lib/palette';

const path = '/events/pray-and-work';
const description = 'A special Sunday gathering with Pastor Mebo Praise. January 3, 2027 at 9:00 AM.';

export const metadata: Metadata = {
  title: 'Pray & Work!',
  description: `Join Gospel Springs Kitale for Pray & Work! with Pastor Mebo Praise on Sunday, January 3, 2027 at 9:00 AM.`,
  alternates: { canonical: path },
  openGraph: {
    title: 'Pray & Work! | Gospel Springs Kitale',
    description,
    url: `${SITE.url}${path}`,
    images: [{ url: '/assets/event-poster.png', width: 691, height: 900, alt: 'Pray & Work! event poster featuring Pastor Mebo Praise' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pray & Work! | Gospel Springs Kitale',
    description,
    images: ['/assets/event-poster.png'],
  },
};

export default function PrayAndWorkPage() {
  return (
    <>
      {/* Hero */}
      <Box sx={{ background: `radial-gradient(circle at 20% 10%, rgba(116,69,156,0.55), transparent 45%), ${palette.navy}`, color: palette.cream, py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 8 }} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={3}>
                <Typography variant="overline" sx={{ color: palette.gold }}>Gospel Springs Kitale presents</Typography>
                <Typography component="h1" sx={{ fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em', fontSize: { xs: '3.6rem', md: '5.4rem' }, lineHeight: 0.95 }}>
                  Pray <Box component="em" sx={{ color: palette.gold, fontStyle: 'italic' }}>&amp;</Box> Work!
                </Typography>
                <Typography sx={{ fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em', fontStyle: 'italic', fontSize: '1.25rem', color: palette.gold }}>
                  “The Lord will open the heavens, the storehouse of his bounty...”
                </Typography>
                <Typography variant="overline" sx={{ color: '#c9c6d4' }}>Deuteronomy 28:12</Typography>
                <Typography sx={{ fontSize: '1.1rem', color: '#e9e4f2', maxWidth: 520 }}>
                  A moment to seek God, renew our purpose and step forward in faith and action.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                  <Button href="#details" variant="contained" color="secondary" size="large" endIcon={<ArrowForward />}>
                    Be part of it
                  </Button>
                  <Button href="#about" color="inherit" size="large">Discover the gathering</Button>
                </Stack>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ pt: 1 }}>
                  <AccessTimeIcon sx={{ color: palette.gold }} />
                  <Typography><b>SUNDAY, 3 JANUARY 2027</b> · 9:00 AM · KITALE</Typography>
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ position: 'relative', maxWidth: 440, mx: 'auto' }}>
                <Image
                  src="/assets/event-poster.png"
                  alt="Pray and Work church event poster featuring Pastor Mebo Praise"
                  width={691}
                  height={900}
                  priority
                  sizes="(max-width: 900px) 80vw, 440px"
                  style={{ width: '100%', height: 'auto', borderRadius: 16, border: '1px solid rgba(216,182,108,0.4)' }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Countdown */}
      <Container maxWidth="lg" component="section" aria-labelledby="countdown-heading" sx={{ py: { xs: 8, md: 10 }, textAlign: 'center' }}>
        <Typography id="countdown-heading" variant="overline" sx={{ color: palette.goldDeep }}>Save the date</Typography>
        <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, mb: 4 }}>
          The gathering is <Box component="em" sx={{ color: palette.purple }}>almost here.</Box>
        </Typography>
        <Countdown />
      </Container>

      {/* About */}
      <Box id="about" component="section" sx={{ py: { xs: 8, md: 10 }, bgcolor: '#ffffff' }}>
        <Container maxWidth="md">
          <SectionHeading kicker="The heart of the gathering" title="Pray with faith." accent="Work with purpose." />
          <Typography sx={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
            Prayer aligns our hearts with God. Purpose calls us to put our faith into action. Join us for a Sunday of encouragement,
            worship and a reminder that faith and faithful work belong together.
          </Typography>
          <Card sx={{ mt: 5, p: { xs: 3, md: 4 }, bgcolor: palette.navy, color: palette.cream, borderColor: 'rgba(216,182,108,0.35)' }}>
            <CardContent sx={{ p: 0 }}>
              <Typography variant="overline" sx={{ color: palette.gold }}>This year&apos;s scripture</Typography>
              <Typography sx={{ fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em', fontSize: '1.3rem', fontStyle: 'italic', mt: 1.5, lineHeight: 1.6 }}>
                “The Lord will open the heavens, the storehouse of his bounty, to send rain on your land in season and to bless all the work of your hands.”
              </Typography>
              <Typography sx={{ mt: 2, fontWeight: 700, color: palette.gold }}>DEUTERONOMY 28:12</Typography>
            </CardContent>
          </Card>
        </Container>
      </Box>

      {/* Speaker */}
      <Container maxWidth="lg" component="section" aria-labelledby="speaker-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ position: 'relative', maxWidth: 380, mx: 'auto' }}>
              <Image
                src="/assets/pastor-mebo-praise.png"
                alt="Pastor Mebo Praise"
                width={383}
                height={570}
                sizes="(max-width: 900px) 80vw, 380px"
                style={{ width: '100%', height: 'auto', borderRadius: 16, display: 'block' }}
              />
              <Typography variant="overline" sx={{ position: 'absolute', bottom: 12, left: 12, bgcolor: palette.navy, color: palette.gold, px: 1.5, py: 0.5, borderRadius: 1 }}>
                Guest speaker
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack spacing={2.5}>
              <Typography variant="overline" sx={{ color: palette.goldDeep }}>Come expectant</Typography>
              <Typography id="speaker-heading" variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.6rem' } }}>
                Meet our <Box component="em" sx={{ color: palette.purple }}>guest speaker.</Box>
              </Typography>
              <Typography variant="h3" sx={{ fontSize: '1.5rem' }}>Pastor Mebo Praise</Typography>
              <Typography color="text.secondary" sx={{ fontSize: '1.05rem', lineHeight: 1.8 }}>
                We look forward to welcoming Pastor Mebo Praise as we gather around the theme “Pray &amp; Work!” Come ready for a
                meaningful time of fellowship and encouragement.
              </Typography>
              <Button href="#details" variant="outlined" sx={{ alignSelf: 'flex-start' }} endIcon={<ArrowForward />}>
                Event information
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* Details */}
      <Box id="details" component="section" sx={{ py: { xs: 8, md: 10 }, bgcolor: '#ffffff' }}>
        <Container maxWidth="md">
          <SectionHeading kicker="Make your plans" title="We'll save" accent="a place for you." intro="Come as you are. Bring a friend, family member or someone who needs encouragement." />
          <Card sx={{ p: { xs: 3, md: 4 } }}>
            <Stack spacing={3}>
              <DetailRow icon={<AccessTimeIcon />} label="Date & time" primary="Sunday, 3 January 2027" secondary="9:00 AM" />
              <DetailRow icon={<PlaceIcon />} label="Venue" primary="Gospel Springs Kitale" secondary={DIRECTIONS.summary} />
              <Box sx={{ pl: { sm: 8 } }}><Directions /></Box>
              <DetailRow icon={<StarIcon />} label="Guest speaker" primary="Pastor Mebo Praise" secondary="Pray & Work!" />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  href={PRAY_AND_WORK.mapsUrl}
                  target="_blank"
                  rel="noopener"
                  variant="contained"
                  color="secondary"
                  startIcon={<DirectionsIcon />}
                  fullWidth
                >
                  Get directions
                </Button>
                <AddToCalendarButton />
              </Stack>
            </Stack>
          </Card>
        </Container>
      </Box>

      {/* Closing */}
      <Box component="section" sx={{ py: { xs: 9, md: 12 }, textAlign: 'center', bgcolor: palette.navy, color: palette.cream }}>
        <Container maxWidth="sm">
          <Typography variant="overline" sx={{ color: palette.gold }}>A new year. A renewed purpose.</Typography>
          <Typography variant="h2" sx={{ fontSize: { xs: '2.2rem', md: '2.8rem' }, my: 2 }}>
            Pray boldly. <Box component="em" sx={{ color: palette.gold }}>Work faithfully.</Box>
          </Typography>
          <Typography sx={{ color: '#e9e4f2', mb: 4 }}>We can&apos;t wait to worship and fellowship with you.</Typography>
          <Button href="#details" variant="contained" color="secondary" size="large" endIcon={<ArrowForward />}>
            Join us on 3 January
          </Button>
          {CHURCH_SITE_READY && <Typography sx={{ mt: 4 }}>
            <Link href="/" style={{ color: palette.gold }}>Back to the church home</Link>
          </Typography>}
        </Container>
      </Box>
    </>
  );
}

function DetailRow({ icon, label, primary, secondary }: { icon: React.ReactNode; label: string; primary: string; secondary: string }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box sx={{ width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(74,42,108,0.08)', color: palette.purple, flexShrink: 0 }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="overline" color="text.secondary">{label}</Typography>
        <Typography sx={{ fontWeight: 700 }}>{primary}</Typography>
        <Typography color="text.secondary">{secondary}</Typography>
      </Box>
    </Stack>
  );
}
