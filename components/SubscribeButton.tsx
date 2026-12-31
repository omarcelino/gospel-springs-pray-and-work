import Button from '@mui/material/Button';
import YouTubeIcon from '@mui/icons-material/YouTube';
import { YOUTUBE_CHANNEL } from '@/lib/youtube';

export default function SubscribeButton({ size = 'large' }: { size?: 'medium' | 'large' }) {
  return (
    <Button
      href={YOUTUBE_CHANNEL.url}
      target="_blank"
      rel="noopener"
      variant="contained"
      color="error"
      size={size}
      startIcon={<YouTubeIcon />}
      aria-label={`Subscribe to ${YOUTUBE_CHANNEL.name} on YouTube (opens in a new tab)`}
      sx={{ bgcolor: '#c4302b', '&:hover': { bgcolor: '#a32520' } }}
    >
      Subscribe on YouTube
    </Button>
  );
}
