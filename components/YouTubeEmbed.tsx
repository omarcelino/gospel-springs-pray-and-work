import Box from '@mui/material/Box';
import { embedUrl } from '@/lib/youtube';

// Responsive 16:9 player using the privacy-enhanced YouTube embed.
export default function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 3, overflow: 'hidden', bgcolor: 'black' }}>
      <Box
        component="iframe"
        src={embedUrl(id)}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      />
    </Box>
  );
}
