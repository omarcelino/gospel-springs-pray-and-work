'use client';

import { useMemo, useState, type SyntheticEvent } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import MediaCard from './MediaCard';
import { CATEGORY_LABEL, type MediaCategory, type MediaItem } from '@/lib/youtube';

type Filter = 'all' | MediaCategory;

// Category filter over the verified media list. Only categories present in the data are offered.
export default function MediaLibrary({ items }: { items: MediaItem[] }) {
  const [filter, setFilter] = useState<Filter>('all');

  const categories = useMemo(() => {
    const present = new Set(items.map(i => i.category));
    return (Object.keys(CATEGORY_LABEL) as MediaCategory[]).filter(c => present.has(c));
  }, [items]);

  const visible = filter === 'all' ? items : items.filter(i => i.category === filter);

  return (
    <Box>
      {categories.length > 1 && (
        <Tabs
          value={filter}
          onChange={(_e: SyntheticEvent, value: Filter) => setFilter(value)}
          aria-label="Filter videos by category"
          sx={{ mb: 4 }}
        >
          <Tab value="all" label="All" />
          {categories.map(c => (
            <Tab key={c} value={c} label={CATEGORY_LABEL[c]} />
          ))}
        </Tabs>
      )}
      {visible.length === 0 ? (
        <Typography color="text.secondary">No videos in this category yet.</Typography>
      ) : (
        <Grid container spacing={3}>
          {visible.map(item => (
            <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <MediaCard item={item} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
