'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ArticleCard from '@/components/ArticleCard';
import HomeCarousel from '@/components/HomeCarousel';
import { slugify } from '@/lib/utils';
import { argentineProvinces } from '@/lib/provinces';
import type { Article, Category, MediaItem } from '@/types';
import type { SiteSettings } from '@/lib/content';

const POSTS_PER_PAGE = 15;

const HOME_TOPICS = [
  {
    label: 'Destinos',
    description: 'Lugares para conocer y recorrer',
    categorySlugs: ['destinos', 'turismo'],
    search: 'destinos',
  },
  {
    label: 'Patrimonio',
    description: 'Historia, arquitectura y tradiciones',
    categorySlugs: ['patrimonio', 'cultura'],
    search: 'patrimonio',
  },
  {
    label: 'Agenda Cultural',
    description: 'Festivales, ferias y propuestas',
    categorySlugs: ['agenda', 'agenda-cultural', 'eventos'],
    search: 'agenda cultural',
  },
  {
    label: 'Gastronomía',
    description: 'Sabores de cada región',
    categorySlugs: ['gastronomia'],
    search: 'gastronomía',
  },
];

interface HomeClientProps {
  articles: Article[];
  categories: Category[];
  media: MediaItem[];
  settings: SiteSettings;
}

function normalizeSearch(text: string): string {
  return text
    .toLocaleLowerCase('es-AR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function topicHref(topic: typeof HOME_TOPICS[number], categories: Category[]): string {
  const category = categories.find(item =>
    topic.categorySlugs.includes(slugify(item.slug || item.name))
  );

  return category
    ? '/categoria/' + (category.slug || slugify(category.name))
    : '/?s=' + encodeURIComponent(topic.search);
}

export default function HomeClient({ articles, categories, media, settings }: HomeClientProps) {
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('s')?.trim() || '';
  const isSearching = Boolean(searchQuery);

  const sortedArticles = useMemo(() => {
    return [...articles]
      .filter(article => article.status === 'publish')
      .sort((a, b) => new Date(b.date_created || 0).getTime() - new Date(a.date_created || 0).getTime());
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (!searchQuery) return sortedArticles;
    const query = normalizeSearch(searchQuery);

    return sortedArticles.filter(article =>
      normalizeSearch(article.title).includes(query)
      || normalizeSearch(article.content_html || '').includes(query)
      || (article.category_names || []).some(category => normalizeSearch(category).includes(query))
    );
  }, [sortedArticles, searchQuery]);

  const featuredArticles = isSearching ? [] : sortedArticles.slice(0, 7);
  const featuredIds = useMemo(
    () => new Set(featuredArticles.map(article => String(article.id))),
    [featuredArticles]
  );
  const feedArticles = isSearching
    ? filteredArticles
    : filteredArticles.filter(article => !featuredIds.has(String(article.id)));
  const displayedArticles = feedArticles.slice(0, visibleCount);
  const hasMore = visibleCount < feedArticles.length;
  const showLatest = isSearching || feedArticles.length > 0 || sortedArticles.length === 0;

  return (
    <main className="home-page">
      <div className="home-shell">
        <h1 className="home-sr-only">
          {settings.hero_title} {settings.hero_highlight}
        </h1>

        {!isSearching && (
          <HomeCarousel
            articles={featuredArticles}
            media={media}
            eyebrow={settings.hero_eyebrow}
            title={settings.hero_title + ' ' + settings.hero_highlight}
            description={settings.hero_description}
            ctaLabel={settings.hero_cta_label}
            ctaHref={settings.hero_cta_href}
          />
        )}

        {showLatest && (
          <section className="home-latest" aria-labelledby="home-latest-title">
            <div className="home-section-heading">
              <div>
                <span className="home-section-eyebrow">
                  {isSearching ? 'Búsqueda' : 'Lo más reciente'}
                </span>
                <h2 id="home-latest-title">
                  {isSearching ? 'Resultados de búsqueda' : 'Últimas historias'}
                </h2>
              </div>
              <span className="home-results-count">
                {feedArticles.length} {feedArticles.length === 1 ? 'artículo' : 'artículos'}
              </span>
            </div>

            {isSearching && (
              <p className="home-search-summary">
                Coincidencias para <strong>“{searchQuery}”</strong>
              </p>
            )}

            {displayedArticles.length > 0 ? (
              <div className="article-grid home-article-grid">
                {displayedArticles.map(article => (
                  <ArticleCard key={article.id} article={article} media={media} variant="home" />
                ))}
              </div>
            ) : (
              <div className="home-empty-state" aria-live="polite">
                <span aria-hidden="true">⌕</span>
                <h2>{isSearching ? 'No encontramos historias con esos términos' : settings.empty_title}</h2>
                <p>{isSearching ? 'Probá con otro lugar, tema o actividad cultural.' : settings.empty_description}</p>
              </div>
            )}

            {hasMore && (
              <div className="home-load-more-wrap">
                <button
                  type="button"
                  onClick={() => setVisibleCount(current => current + POSTS_PER_PAGE)}
                  className="home-load-more"
                >
                  Cargar más historias <span aria-hidden="true">↓</span>
                </button>
              </div>
            )}
          </section>
        )}

        {!isSearching && (
          <>
            <nav className="home-topic-links" aria-label="Explorar temas">
              {HOME_TOPICS.map(topic => (
                <Link className="home-topic-link" href={topicHref(topic, categories)} key={topic.label}>
                  <span className="home-topic-copy">
                    <strong>{topic.label}</strong>
                    <span>{topic.description}</span>
                  </span>
                  <span className="home-topic-arrow" aria-hidden="true">↗</span>
                </Link>
              ))}
            </nav>

            <section className="home-province-section" aria-labelledby="province-explorer-title">
              <div className="province-explorer">
                <div className="province-explorer-heading">
                  <div>
                    <span className="province-explorer-eyebrow">Argentina, destino por destino</span>
                    <h2 id="province-explorer-title">Explorá por provincia</h2>
                  </div>
                  <p>Historias, patrimonio y experiencias culturales de todo el país.</p>
                </div>
                <nav className="province-grid" aria-label="Provincias argentinas">
                  {argentineProvinces.map((province, index) => {
                    const category = categories.find(item =>
                      item.slug === province.slug || slugify(item.name) === province.slug
                    );
                    return (
                      <Link
                        key={province.slug}
                        href={'/categoria/' + province.slug}
                        className="province-card"
                        aria-label={'Explorar ' + province.displayName}
                      >
                        <span className="province-card-index" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="province-card-name">{province.name}</span>
                        <span className="province-card-count">
                          {category?.count || 0} notas <span aria-hidden="true">→</span>
                        </span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
