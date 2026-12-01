'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getArticleImage } from '@/lib/article-media';
import { formatDate } from '@/lib/utils';
import type { Article, MediaItem } from '@/types';

interface HomeCarouselProps {
  articles: Article[];
  media: MediaItem[];
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

function cleanExcerpt(excerpt: string | undefined): string {
  return (excerpt || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 165);
}

function StoryImage({ article, media, className = '' }: {
  article: Article;
  media: MediaItem[];
  className?: string;
}) {
  const imageUrl = getArticleImage(article, media);
  const classes = 'home-story-image' + (imageUrl ? '' : ' is-placeholder') + (className ? ' ' + className : '');

  return (
    <span
      className={classes}
      style={imageUrl ? { backgroundImage: 'url(' + JSON.stringify(imageUrl) + ')' } : undefined}
      aria-hidden="true"
    />
  );
}

export default function HomeCarousel({
  articles,
  media,
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref,
}: HomeCarouselProps) {
  const sideStoryCount = Math.min(2, Math.max(0, articles.length - 1));
  const slideCount = Math.max(1, Math.min(5, articles.length - sideStoryCount));
  const slides = articles.slice(0, slideCount);
  const sideStories = articles.slice(slideCount, slideCount + sideStoryCount);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const isPaused = isHovered || hasFocus || manualPause;

  useEffect(() => {
    if (
      slides.length < 2
      || isPaused
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setActiveIndex(current => (current + 1) % slides.length);
    }, 7000);

    return () => window.clearInterval(interval);
  }, [slides.length, isPaused]);

  const showSlide = (index: number) => {
    setActiveIndex((index + slides.length) % slides.length);
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
  };

  if (!articles.length) {
    return (
      <section className="home-feature-layout is-solo" aria-label="Historias destacadas">
        <div className="home-feature-empty">
          <span className="home-feature-kicker">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{description}</p>
          <Link href={ctaHref} className="home-carousel-cta">
            {ctaLabel} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      className={'home-feature-layout' + (sideStories.length ? '' : ' is-solo')}
      aria-label="Historias destacadas"
    >
      <div
        className="home-carousel"
        role="group"
        aria-label="Carrusel de historias destacadas"
        aria-roledescription="carrusel"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setHasFocus(true)}
        onBlur={handleBlur}
      >
        {slides.map((article, index) => {
          const category = article.category_names?.[0];
          const isActive = index === activeIndex;
          const articleUrl = '/articulo/' + (article.slug || article.id);
          const excerpt = cleanExcerpt(article.excerpt);

          return (
            <article
              className={'home-carousel-slide' + (isActive ? ' is-active' : '')}
              key={article.id || article.slug || index}
              role="group"
              aria-hidden={!isActive}
              aria-roledescription="diapositiva"
              aria-label={(index + 1) + ' de ' + slides.length + ': ' + article.title}
            >
              <StoryImage article={article} media={media} className="home-carousel-image" />
              <span className="home-carousel-shade" aria-hidden="true" />
              <Link
                href={articleUrl}
                className="home-carousel-link"
                tabIndex={isActive ? 0 : -1}
                aria-label={'Leer artículo: ' + article.title}
              >
                <span className="home-carousel-copy">
                  <span className="home-carousel-kicker">{eyebrow || 'Historia destacada'}</span>
                  {category && <span className="home-carousel-category">{category}</span>}
                  <h2 className="home-carousel-title">{article.title}</h2>
                  {excerpt && <span className="home-carousel-excerpt">{excerpt}</span>}
                  <span className="home-carousel-cta">Leer nota <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            </article>
          );
        })}

        {slides.length > 1 && (
          <div className="home-carousel-controls" aria-label="Controles del carrusel">
            <button
              type="button"
              className="home-carousel-pause"
              aria-pressed={manualPause}
              onClick={() => setManualPause(value => !value)}
            >
              {manualPause ? 'Reanudar' : 'Pausar'}
            </button>
            <button
              type="button"
              className="home-carousel-arrow"
              aria-label="Historia anterior"
              onClick={() => showSlide(activeIndex - 1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <div className="home-carousel-dots" aria-label="Elegir historia destacada">
              {slides.map((article, index) => (
                <button
                  type="button"
                  key={article.id || article.slug || index}
                  className={'home-carousel-dot' + (index === activeIndex ? ' is-active' : '')}
                  aria-label={'Mostrar historia ' + (index + 1) + ': ' + article.title}
                  aria-current={index === activeIndex ? 'true' : undefined}
                  onClick={() => showSlide(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className="home-carousel-arrow"
              aria-label="Historia siguiente"
              onClick={() => showSlide(activeIndex + 1)}
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>
        )}
      </div>

      {sideStories.length > 0 && (
        <aside className="home-side-stories" aria-label="Más historias para descubrir">
          {sideStories.map(article => (
            <Link
              className="home-side-story"
              href={'/articulo/' + (article.slug || article.id)}
              key={article.id || article.slug}
            >
              <StoryImage article={article} media={media} />
              <span className="home-side-story-copy">
                <span className="home-side-story-category">{article.category_names?.[0] || 'Cultura'}</span>
                <span className="home-side-story-title">{article.title}</span>
                {article.date_created && (
                  <time className="home-side-story-date" dateTime={article.date_created}>
                    {formatDate(article.date_created)}
                  </time>
                )}
              </span>
            </Link>
          ))}
        </aside>
      )}
    </section>
  );
}
