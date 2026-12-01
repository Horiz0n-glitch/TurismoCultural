'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import ArticleCard from '@/components/ArticleCard';
import HomeCarousel from '@/components/HomeCarousel';
import backupData from '@/data/backup.json';
import { getArticleImage } from '@/lib/article-media';

const POSTS_PER_PAGE = 9;
const FEATURED_STORY_COUNT = 7;

const HOME_TOPICS = [
  { label: 'Destinos', description: 'Lugares para descubrir', href: '/categoria/turismo' },
  { label: 'Patrimonio', description: 'Historias y memoria', href: '/categoria/patrimonio' },
  { label: 'Agenda cultural', description: 'Eventos y encuentros', href: '/categoria/eventos' },
  { label: 'Gastronomía', description: 'Sabores que cuentan', href: '/categoria/gastronomico' },
];

export default function HomePage() {
  const { articles = [] } = backupData;
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);

  const sortedArticles = useMemo(() => {
    return [...articles]
      .filter(article => article.status === 'publish')
      .sort((a, b) => new Date(b.date_created || 0) - new Date(a.date_created || 0));
  }, [articles]);

  const featuredArticles = useMemo(() => {
    return sortedArticles.filter(article => getArticleImage(article)).slice(0, FEATURED_STORY_COUNT);
  }, [sortedArticles]);

  const featuredIds = useMemo(
    () => new Set(featuredArticles.map(article => String(article.id))),
    [featuredArticles]
  );

  const searchQuery = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('s')?.trim() || ''
    : '';

  const filteredArticles = useMemo(() => {
    if (!searchQuery) return sortedArticles;
    const query = searchQuery.toLocaleLowerCase('es-AR');

    return sortedArticles.filter(article =>
      article.title.toLocaleLowerCase('es-AR').includes(query)
      || (article.content_html || '').toLocaleLowerCase('es-AR').includes(query)
      || (article.category_names || []).some(category =>
        category.toLocaleLowerCase('es-AR').includes(query)
      )
    );
  }, [sortedArticles, searchQuery]);

  const isSearching = Boolean(searchQuery);
  const feedArticles = isSearching
    ? filteredArticles
    : filteredArticles.filter(article => !featuredIds.has(String(article.id)));
  const displayedArticles = feedArticles.slice(0, visibleCount);
  const hasMore = visibleCount < feedArticles.length;

  return (
    <main className="home-page">
      <div className="home-shell">
        <h1 className="home-sr-only">Descubre el Turismo Cultural</h1>

        {!isSearching && <HomeCarousel articles={featuredArticles} />}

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
                <ArticleCard key={article.id} article={article} variant="home" />
              ))}
            </div>
          ) : (
            <div className="home-empty-state">
              <span aria-hidden="true">⌕</span>
              <h2>No encontramos historias con esos términos</h2>
              <p>Probá con otro lugar, tema o actividad cultural.</p>
            </div>
          )}

          {hasMore && (
            <div className="home-load-more-wrap">
              <button
                type="button"
                onClick={() => setVisibleCount(current => current + POSTS_PER_PAGE)}
                className="home-load-more"
              >
                Cargar más historias
                <span aria-hidden="true"> ↓</span>
              </button>
            </div>
          )}
        </section>

        {!isSearching && (
          <nav className="home-topic-links" aria-label="Explorar temas">
            {HOME_TOPICS.map(topic => (
              <Link className="home-topic-link" href={topic.href} key={topic.label}>
                <span className="home-topic-copy">
                  <strong>{topic.label}</strong>
                  <span>{topic.description}</span>
                </span>
                <span className="home-topic-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </main>
  );
}
