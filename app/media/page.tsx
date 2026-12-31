import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import OpenInNew from '@mui/icons-material/OpenInNew';
import SubscribeButton from '@/components/SubscribeButton';
import MediaLibrary from '@/components/MediaLibrary';
import YouTubeEmbed from '@/components/YouTubeEmbed';
import SectionHeading from '@/components/SectionHeading';
import { MEDIA, YOUTUBE_CHANNEL, featuredItem, watchUrl } from '@/lib/youtube';
import { palette } from '@/lib/palette';

export const metadata: Metadata = {
  title: 'Sermons & Media',
  description: 'Watch sermons and teaching from Gospel Springs Kitale on YouTube.',
  alternates: { canonical: '/media' },
};

export default function MediaPage() {
  const featured = featuredItem();

  return (
    <>
      <Box sx={{ bgcolor: palette.navy, color: palette.cream, py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Typography variant="overline" sx={{ color: palette.gold }}>Sermons &amp; media</Typography>
              <Typography component="h1" variant="h1" sx={{ fontSize: { xs: '2.6rem', md: '3.6rem' }, mt: 1, mb: 2 }}>
                Watch and be <Box component="em" sx={{ color: palette.gold }}>encouraged.</Box>
              </Typography>
              <Typography sx={{ color: '#e9e4f2', fontSize: '1.1rem', maxWidth: 560, mb: 4 }}>
                Sermons and teaching from our church channel on YouTube.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <SubscribeButton />
                <Button href={YOUTUBE_CHANNEL.videosUrl} target="_blank" rel="noopener" color="inherit" size="large" endIcon={<OpenInNew />}>
                  Watch on YouTube
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {featured && (
        <Container maxWidth="lg" component="section" aria-labelledby="featured-heading" sx={{ py: { xs: 8, md: 10 } }}>
          <SectionHeading kicker="Featured" title={featured.title} />
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <YouTubeEmbed id={featured.id} title={featured.title} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={2}>
                {featured.date && <Typography color="text.secondary">{featured.date}</Typography>}
                {featured.speaker && <Typography sx={{ fontWeight: 700 }}>{featured.speaker}</Typography>}
                {featured.description && <Typography color="text.secondary">{featured.description}</Typography>}
                <Button href={watchUrl(featured.id)} target="_blank" rel="noopener" variant="outlined" endIcon={<OpenInNew />} sx={{ alignSelf: 'flex-start' }}>
                  Watch on YouTube
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      )}

      <Container maxWidth="lg" component="section" aria-labelledby="library-heading" sx={{ pb: { xs: 8, md: 10 } }}>
        <SectionHeading kicker="Library" title="All" accent="videos." />
        {MEDIA.length > 0 ? (
          <MediaLibrary items={MEDIA} />
        ) : (
          <Box sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, border: `1px dashed ${palette.goldDeep}`, bgcolor: '#ffffff' }}>
            <Typography variant="h3" sx={{ fontSize: '1.4rem', mb: 1 }}>Videos are being confirmed</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Sermons will be listed here once the church has confirmed each video&apos;s title, date and speaker. Until then, the full list is on our channel.
            </Typography>
            <Button href={YOUTUBE_CHANNEL.videosUrl} target="_blank" rel="noopener" variant="contained" endIcon={<OpenInNew />}>
              View all videos on YouTube
            </Button>
          </Box>
        )}
      </Container>
    </>
  );
}
