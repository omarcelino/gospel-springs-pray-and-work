import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { CATEGORY_LABEL, thumbnailUrl, watchUrl, type MediaItem } from '@/lib/youtube';
import { palette } from '@/lib/palette';

export default function MediaCard({ item }: { item: MediaItem }) {
  return (
    <Card component="article" aria-labelledby={`media-${item.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        component="a"
        href={watchUrl(item.id)}
        target="_blank"
        rel="noopener"
        aria-label={`Watch "${item.title}" on YouTube (opens in a new tab)`}
        sx={{ display: 'block', position: 'relative', aspectRatio: '16 / 9', bgcolor: palette.navy }}
      >
        {/* Thumbnail served by YouTube; alt text is empty because the link label describes it. */}
        <Box component="img" src={thumbnailUrl(item.id)} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Box>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Stack direction="row" spacing={1}>
          <Chip size="small" label={CATEGORY_LABEL[item.category]} sx={{ bgcolor: 'rgba(74,42,108,0.1)', color: palette.purple, fontWeight: 600 }} />
          {item.date && <Chip size="small" variant="outlined" label={item.date} />}
        </Stack>
        <Typography id={`media-${item.id}`} variant="h3" sx={{ fontSize: '1.2rem' }}>{item.title}</Typography>
        {item.speaker && <Typography color="text.secondary">{item.speaker}</Typography>}
        <Box sx={{ mt: 'auto', pt: 1 }}>
          <Button href={watchUrl(item.id)} target="_blank" rel="noopener" endIcon={<OpenInNew />} variant="text">
            Watch on YouTube
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
