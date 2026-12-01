import type { Article, MediaItem } from '@/types';

function extractFirstImage(html: string | undefined): string | null {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  return match?.[1] || null;
}

export function getArticleImage(article: Article, media: MediaItem[] = []): string | null {
  const mediaItem = article.featured_media_id
    ? media.find(item => item.id === article.featured_media_id)
    : null;

  return mediaItem?.url || article.featured_image || extractFirstImage(article.content_html);
}
