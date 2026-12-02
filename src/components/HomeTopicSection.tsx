import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';
import { getArticleImage } from '@/lib/article-media';
import { slugify } from '@/lib/utils';
import type { Article, MediaItem } from '@/types';

export interface HomeTopic {
  label: string;
  description: string;
  categorySlugs: string[];
  href: string;
}

interface HomeTopicSectionProps {
  topics: HomeTopic[];
  articles: Article[];
  media: MediaItem[];
}

export default function HomeTopicSection({ topics, articles, media }: HomeTopicSectionProps) {
  const cards = useMemo(() => topics.map(topic => {
    const imageArticle = articles.find(article =>
      article.category_names.some(name => topic.categorySlugs.includes(slugify(name)))
      && getArticleImage(article, media)
    );

    return {
      ...topic,
      slug: slugify(topic.label),
      image: imageArticle ? getArticleImage(imageArticle, media) : null,
    };
  }), [articles, media, topics]);

  return (
    <section className="home-topic-section" aria-labelledby="home-topic-title">
      <div className="home-topic-heading">
        <span className="home-topic-eyebrow">Un país, muchas formas de recorrerlo</span>
        <h2 id="home-topic-title">Explorá por interés</h2>
        <p>Elegí tu próxima historia cultural.</p>
      </div>

      <nav className="home-topic-links" aria-label="Explorar temas">
        {cards.map(topic => (
          <Link
            className={'home-topic-link topic-' + topic.slug}
            href={topic.href}
            key={topic.label}
            aria-label={'Explorar ' + topic.label}
          >
            <span className="home-topic-media">
              {topic.image ? (
                <Image
                  src={topic.image}
                  alt=""
                  fill
                  sizes="(max-width: 560px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  unoptimized
                />
              ) : (
                <span className={'home-topic-art topic-art-' + topic.slug} aria-hidden="true">
                  <span className="home-topic-art-mark">{topic.label.slice(0, 1)}</span>
                  <span className="home-topic-art-note">Turismo cultural</span>
                </span>
              )}
              <span className="home-topic-shade" aria-hidden="true" />
            </span>
            <span className="home-topic-content">
              <span className="home-topic-copy">
                <strong>{topic.label}</strong>
                <span>{topic.description}</span>
              </span>
              <span className="home-topic-arrow" aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
