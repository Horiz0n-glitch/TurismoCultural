import mediaData from '@/data/media.json';

function extractFirstImage(html) {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  return match?.[1] || null;
}

export function getArticleImage(article) {
  if (!article) return null;

  const featuredMedia = article.featured_media_id;
  const mediaId = featuredMedia && typeof featuredMedia === 'object'
    ? featuredMedia.id
    : featuredMedia;
  const mediaItem = mediaId
    ? mediaData.find(item => String(item.id) === String(mediaId))
    : null;

  return article.featured_image_url
    || article.featured_media_url
    || article.featured_image?.url
    || article.featured_media?.url
    || (typeof article.featured_image === 'string' ? article.featured_image : null)
    || (typeof featuredMedia === 'string' && /^https?:\/\//i.test(featuredMedia) ? featuredMedia : null)
    || mediaItem?.url
    || extractFirstImage(article.content_html);
}
