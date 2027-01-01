import Link from '@/components/NavLink';
import Image from 'next/image';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Campaign from '@mui/icons-material/Campaign';
import Directions from '@/components/Directions';
import SectionHeading from '@/components/SectionHeading';
import SubscribeButton from '@/components/SubscribeButton';
import YouTubeEmbed from '@/components/YouTubeEmbed';
import { YOUTUBE_CHANNEL, featuredItem } from '@/lib/youtube';
import { PRAY_AND_WORK } from '@/lib/event';
import { GIVING_READY } from '@/lib/giving';
import { DIRECTIONS } from '@/lib/site';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { ImagePlaceholder, ToConfirm } from '@/components/Placeholder';
import { palette } from '@/lib/palette';

// Proposed categories from the approved plan. Not confirmed church programmes.
const MINISTRIES = ['Worship', 'Youth', 'Children', "Women's Ministry", "Men's Ministry", 'Prayer', 'Evangelism', 'Community Outreach'];

const STATS = ['Members', 'Years in Kitale', 'Ministries', 'Outreach projects'];

export default function HomePage() {
  return (
    <>
      {/* 1. Announcement banner */}
      <Box component="aside" aria-label="Announcement" sx={{ bgcolor: palette.purple, color: '#ffffff', py: 1.5, px: 2, textAlign: 'center' }}>
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" flexWrap="wrap">
          <Campaign fontSize="small" sx={{ color: palette.gold }} aria-hidden />
          <Typography component="p" sx={{ fontWeight: 600 }}>
            Upcoming: Pray &amp; Work! · Sunday, 3 January 2027 at 9:00 AM
          </Typography>
          <Button component={Link} href="/events/pray-and-work" size="small" color="secondary" variant="contained">
            Event details
          </Button>
        </Stack>
      </Box>

      {/* 2. Hero */}
      <Box sx={{ background: `linear-gradient(120deg, ${palette.navy} 0%, ${palette.purple} 100%)`, color: palette.cream, py: { xs: 9, md: 14 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={3}>
                <Typography variant="overline" sx={{ color: palette.gold }}>Welcome to</Typography>
                <Typography component="h1" sx={{ fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em', fontSize: { xs: '2.8rem', md: '4.2rem' }, lineHeight: 1.02 }}>
                  Gospel Springs <Box component="em" sx={{ color: palette.gold, fontStyle: 'italic' }}>Kitale</Box>
                </Typography>
                <Typography sx={{ fontSize: '1.15rem', color: '#e9e4f2', maxWidth: 560 }}>
                  Mission statement: <ToConfirm>To be confirmed by the church</ToConfirm>
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button component={Link} href="/events/pray-and-work" variant="contained" color="secondary" size="large" endIcon={<ArrowForward />}>
                    Join Pray &amp; Work!
                  </Button>
                  <Button component={Link} href="/contact" color="inherit" size="large">Plan your visit</Button>
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <ImagePlaceholder label="Church congregation photo" ratio="4 / 5" />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 3. Mission and vision */}
      <Container maxWidth="lg" component="section" aria-labelledby="mission-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <Grid container spacing={4}>
          {['Our mission', 'Our vision'].map(title => (
            <Grid key={title} size={{ xs: 12, md: 6 }}>
              <Card sx={{ p: 4, height: '100%' }}>
                <CardContent sx={{ p: 0 }}>
                  <Typography id={title === 'Our mission' ? 'mission-heading' : undefined} variant="h3" sx={{ mb: 1.5 }}>{title}</Typography>
                  <Typography color="text.secondary"><ToConfirm>Text to be provided by the church</ToConfirm></Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 4. Impact statistics: no figures until verified */}
      <Box component="section" aria-label="Church statistics" sx={{ bgcolor: '#ffffff', py: { xs: 7, md: 9 } }}>
        <Container maxWidth="lg">
          <SectionHeading kicker="Our community" title="Our church in" accent="numbers." align="center" intro="Figures will appear here once the church confirms verified numbers." />
          <Grid container spacing={3}>
            {STATS.map(label => (
              <Grid key={label} size={{ xs: 6, md: 3 }}>
                <Card sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                  <Typography sx={{ fontFamily: 'var(--font-display), ui-monospace, monospace', fontSize: '2.6rem', fontWeight: 500, letterSpacing: '-0.04em', color: palette.purple }}>—</Typography>
                  <Typography variant="overline" color="text.secondary">{label}</Typography>
                  <Box sx={{ mt: 1 }}><ToConfirm>Awaiting verified figure</ToConfirm></Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 5. About */}
      <Container maxWidth="lg" component="section" aria-labelledby="about-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionHeading kicker="About" title="Who we are" accent="in Kitale." />
            <Typography id="about-heading" component="p" color="text.secondary" sx={{ fontSize: '1.05rem', lineHeight: 1.8 }}>
              <ToConfirm>Introduction to Gospel Springs Kitale to be provided by the church</ToConfirm>
            </Typography>
            <Button component={Link} href="/about" variant="text" endIcon={<ArrowForward />} sx={{ mt: 2 }}>
              Learn about our church
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ImagePlaceholder label="Church building or community photo" />
          </Grid>
        </Grid>
      </Container>

      {/* 6. Ministries */}
      <Box component="section" aria-labelledby="ministries-heading" sx={{ bgcolor: '#ffffff', py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <SectionHeading kicker="Ministries" title="Find where" accent="you belong." intro="Proposed ministry categories, to be confirmed by the church." />
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 4 }} aria-label="Ministry categories">
            {MINISTRIES.map(name => (
              <Chip key={name} label={name} variant="outlined" sx={{ borderColor: palette.purple, color: palette.purple, fontWeight: 600 }} />
            ))}
          </Stack>
          <Button component={Link} href="/ministries" variant="outlined" endIcon={<ArrowForward />}>Explore ministries</Button>
        </Container>
      </Box>

      {/* 7. Upcoming events: real event content */}
      <Container maxWidth="lg" component="section" aria-labelledby="events-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <SectionHeading kicker="Upcoming events" title="Next gathering" accent="on the calendar." />
        <Card>
          <CardActionArea component={Link} href="/events/pray-and-work" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '320px 1fr' } }}>
            <Box sx={{ position: 'relative', minHeight: 280, bgcolor: palette.navy }}>
              <Image src="/assets/event-poster.png" alt="Pray and Work event poster" fill sizes="(max-width: 900px) 100vw, 320px" style={{ objectFit: 'contain', padding: 12 }} />
            </Box>
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Typography variant="overline" sx={{ color: palette.goldDeep }}>Sunday, 3 January 2027 · 9:00 AM</Typography>
              <Typography variant="h3" sx={{ mt: 1, mb: 2 }}>Pray &amp; Work!</Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                A special Sunday gathering with Pastor Mebo Praise. A moment to seek God, renew our purpose and step forward in faith and action.
              </Typography>
              <Typography sx={{ color: palette.purple, fontWeight: 700 }}>View event details →</Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      </Container>

      {/* 8. Stories and testimonies */}
      <Box component="section" aria-labelledby="stories-heading" sx={{ bgcolor: '#ffffff', py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <SectionHeading kicker="Stories & testimonies" title="Stories from" accent="our family." />
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map(n => (
              <Grid key={n} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: '100%' }}>
                  <ImagePlaceholder label="Story photo" ratio="4 / 3" />
                  <CardContent>
                    <ToConfirm>{`Story ${n} to be provided`}</ToConfirm>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Button component={Link} href="/stories" variant="text" endIcon={<ArrowForward />} sx={{ mt: 3 }}>See all stories</Button>
        </Container>
      </Box>

      {/* 9. Featured sermon and channel */}
      <Container maxWidth="lg" component="section" aria-labelledby="sermons-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <SectionHeading kicker="Sermons & media" title="Featured" accent="sermon." intro="Watch the latest teaching from our YouTube channel." />
        {featuredItem() ? (
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <YouTubeEmbed id={featuredItem()!.id} title={featuredItem()!.title} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h3" sx={{ fontSize: '1.3rem', mb: 2 }}>{featuredItem()!.title}</Typography>
              <Stack spacing={2} alignItems="flex-start">
                <Button href={`/media`} variant="outlined" endIcon={<ArrowForward />}>All sermons</Button>
                <SubscribeButton size="medium" />
              </Stack>
            </Grid>
          </Grid>
        ) : (
          <Card sx={{ p: { xs: 3, md: 5 } }}>
            <Stack spacing={2} alignItems="flex-start">
              <Typography color="text.secondary">
                Our featured sermon will appear here once the church confirms it. Until then, watch and subscribe on our channel.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <SubscribeButton size="medium" />
                <Button href={YOUTUBE_CHANNEL.videosUrl} target="_blank" rel="noopener" variant="outlined" endIcon={<OpenInNew />}>
                  Watch on YouTube
                </Button>
                <Button component={Link} href="/media" variant="text" endIcon={<ArrowForward />}>Sermons &amp; media</Button>
              </Stack>
            </Stack>
          </Card>
        )}
      </Container>

      {GIVING_READY && (
              <Box component="section" aria-labelledby="giving-heading" sx={{ bgcolor: palette.navy, color: palette.cream, py: { xs: 8, md: 10 } }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="overline" sx={{ color: palette.gold }}>Give &amp; get involved</Typography>
          <Typography id="giving-heading" variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, my: 2 }}>
            Partner with us in <Box component="em" sx={{ color: palette.gold }}>faithful work.</Box>
          </Typography>
          <Typography sx={{ color: '#e9e4f2', mb: 4 }}>
            Giving details are <ToConfirm>To be confirmed by the church</ToConfirm>
          </Typography>
          <Button component={Link} href="/giving" variant="contained" color="secondary" size="large" endIcon={<ArrowForward />}>
            Give / get involved
          </Button>
        </Container>
      </Box>
      )}

      {/* 11. Contact */}
      <Container maxWidth="lg" component="section" aria-labelledby="contact-heading" sx={{ py: { xs: 8, md: 10 } }}>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionHeading kicker="Contact" title="Get in" accent="touch." />
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Questions, prayer requests or planning a visit? Send us a message.
            </Typography>
            <Button component={Link} href="/contact" variant="contained" endIcon={<ArrowForward />}>Contact the church</Button>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ p: 4 }}>
              <Stack spacing={2}>
                <Typography><b>Address:</b> {DIRECTIONS.summary}</Typography>
                <Directions />
                <Button href={PRAY_AND_WORK.mapsUrl} target="_blank" rel="noopener" variant="outlined" sx={{ alignSelf: 'flex-start' }}>Open in Google Maps</Button>
                <Typography><b>Phone / WhatsApp:</b> <ToConfirm>To be confirmed</ToConfirm></Typography>
                <Typography><b>Email:</b> <ToConfirm>To be confirmed</ToConfirm></Typography>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
