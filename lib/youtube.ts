// YouTube integration. No API key is configured, so videos are maintained by hand.
// Add an entry only after checking its title, date, speaker and description on YouTube.
// Never invent these fields: leave optional ones out when they are not confirmed.

export const YOUTUBE_CHANNEL = {
  name: 'OKHASO MAKOTSWE TV',
  url: 'https://www.youtube.com/@okhasomakotswe',
  videosUrl: 'https://www.youtube.com/@okhasomakotswe/videos',
} as const;

export type MediaCategory = 'sermon' | 'teaching';

export interface MediaItem {
  /** 11-character YouTube video ID, copied from the watch URL. */
  id: string;
  title: string;
  category: MediaCategory;
  /** Confirmed upload or preaching date, e.g. "2026-11-08". Omit if unknown. */
  date?: string;
  /** Confirmed speaker name. Omit if unknown. */
  speaker?: string;
  /** Confirmed description. Omit if unknown. */
  description?: string;
  /** Set true to feature on the home page (only one should be featured). */
  featured?: boolean;
}

// Verified entries go here. Empty until the church confirms the videos to show.
export const MEDIA: MediaItem[] = [];

export const CATEGORY_LABEL: Record<MediaCategory, string> = {
  sermon: 'Sermons',
  teaching: 'Teaching',
};

export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

export function thumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function featuredItem(): MediaItem | undefined {
  return MEDIA.find(item => item.featured);
}
