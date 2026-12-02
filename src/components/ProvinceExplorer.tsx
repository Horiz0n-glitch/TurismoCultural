'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';
import { getArticleImage } from '@/lib/article-media';
import { slugify } from '@/lib/utils';
import { argentineProvinces } from '@/lib/provinces';
import type { Article, Category, MediaItem } from '@/types';

type RegionSlug = 'norte' | 'litoral' | 'centro' | 'cuyo' | 'patagonia';
type RegionFilter = RegionSlug | 'todas';

interface ProvinceRegion {
  slug: RegionSlug;
  label: string;
  provinces: string[];
  pin: { left: string; top: string };
}

interface ProvinceExplorerProps {
  articles: Article[];
  categories: Category[];
  media: MediaItem[];
}

const REGIONS: ProvinceRegion[] = [
  {
    slug: 'norte',
    label: 'Norte',
    provinces: ['catamarca', 'jujuy', 'salta', 'santiago-del-estero', 'tucuman'],
    pin: { left: '48%', top: '13%' },
  },
  {
    slug: 'litoral',
    label: 'Litoral',
    provinces: ['chaco', 'corrientes', 'entre-rios', 'formosa', 'misiones', 'santa-fe'],
    pin: { left: '69%', top: '25%' },
  },
  {
    slug: 'centro',
    label: 'Centro',
    provinces: ['buenos-aires', 'caba', 'cordoba', 'la-pampa'],
    pin: { left: '64%', top: '43%' },
  },
  {
    slug: 'cuyo',
    label: 'Cuyo',
    provinces: ['la-rioja', 'mendoza', 'san-juan', 'san-luis'],
    pin: { left: '39%', top: '43%' },
  },
  {
    slug: 'patagonia',
    label: 'Patagonia',
    provinces: ['chubut', 'neuquen', 'rio-negro', 'santa-cruz', 'tierra-del-fuego'],
    pin: { left: '49%', top: '69%' },
  },
];

const DEFAULT_DESTINATIONS = ['salta', 'misiones', 'mendoza', 'cordoba'];
const REGION_BY_PROVINCE = new Map(
  REGIONS.flatMap(region => region.provinces.map(slug => [slug, region] as const))
);

function articleDate(article: Article): number {
  const date = Date.parse(article.date_created || '');
  return Number.isNaN(date) ? 0 : date;
}

export default function ProvinceExplorer({ articles, categories, media }: ProvinceExplorerProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('todas');
  const [showAll, setShowAll] = useState(false);

  const destinations = useMemo(() => argentineProvinces.map(province => {
    const region = REGION_BY_PROVINCE.get(province.slug) || REGIONS[0];
    const category = categories.find(item =>
      item.slug === province.slug || slugify(item.name) === province.slug
    );
    const provinceArticles = articles
      .filter(article => article.status === 'publish' && (
        category
          ? article.categories_ids.includes(category.id)
          : article.category_names.some(name => slugify(name) === province.slug)
      ))
      .sort((a, b) => articleDate(b) - articleDate(a));
    const imageArticle = provinceArticles.find(article => getArticleImage(article, media));

    return {
      province,
      region,
      count: Math.max(category?.count || 0, provinceArticles.length),
      image: imageArticle ? getArticleImage(imageArticle, media) : null,
    };
  }), [articles, categories, media]);

  const visibleDestinations = useMemo(() => {
    const selected = selectedRegion === 'todas'
      ? destinations
      : destinations.filter(destination => destination.region.slug === selectedRegion);

    if (selectedRegion === 'todas') {
      return [...selected].sort((a, b) => {
        const aIndex = DEFAULT_DESTINATIONS.indexOf(a.province.slug);
        const bIndex = DEFAULT_DESTINATIONS.indexOf(b.province.slug);
        if (aIndex >= 0 || bIndex >= 0) {
          if (aIndex < 0) return 1;
          if (bIndex < 0) return -1;
          return aIndex - bIndex;
        }
        return a.province.name.localeCompare(b.province.name, 'es');
      });
    }

    return selected;
  }, [destinations, selectedRegion]);

  const regionCounts = useMemo(() => new Map(
    REGIONS.map(region => [
      region.slug,
      destinations
        .filter(destination => destination.region.slug === region.slug)
        .reduce((total, destination) => total + destination.count, 0),
    ])
  ), [destinations]);

  const shownDestinations = visibleDestinations.slice(0, 4);
  const activeRegion = REGIONS.find(region => region.slug === selectedRegion);
  const allProvinceCount = destinations.length;
  const toggleLabel = showAll
    ? 'Mostrar menos destinos'
    : selectedRegion === 'todas'
      ? 'Ver las ' + allProvinceCount + ' provincias'
      : 'Ver las ' + visibleDestinations.length + ' provincias de ' + (activeRegion?.label || '');

  function selectRegion(region: RegionFilter) {
    setSelectedRegion(region);
    setShowAll(false);
  }

  return (
    <section className="home-province-section" aria-labelledby="province-explorer-title">
      <div className="province-explorer">
        <div className="province-explorer-heading">
          <div>
            <span className="province-explorer-eyebrow">Argentina, destino por destino</span>
            <h2 id="province-explorer-title">Explorá el país</h2>
          </div>
          <p>Historias, patrimonio y experiencias culturales de todo el país.</p>
        </div>

        <div className="province-region-filters" role="group" aria-label="Filtrar destinos por región">
          <button
            type="button"
            className={'province-region-filter' + (selectedRegion === 'todas' ? ' is-active' : '')}
            aria-pressed={selectedRegion === 'todas'}
            onClick={() => selectRegion('todas')}
          >
            Todas
          </button>
          {REGIONS.map(region => {
            const count = regionCounts.get(region.slug) || 0;
            return (
              <button
                key={region.slug}
                type="button"
                className={'province-region-filter' + (selectedRegion === region.slug ? ' is-active' : '')}
                aria-pressed={selectedRegion === region.slug}
                onClick={() => selectRegion(region.slug)}
              >
                {region.label}
                {count > 0 && <span className="province-region-filter-count">{count}</span>}
              </button>
            );
          })}
        </div>

        <div className="province-explorer-layout">
          <aside className="province-map-panel" aria-label="Mapa esquemático de Argentina">
            <p className="province-map-instruction">Elegí una región en el mapa</p>
            <div className="province-map-visual">
              <svg className="province-map-shape" viewBox="0 0 220 500" role="img" aria-labelledby="province-map-title">
                <title id="province-map-title">Mapa esquemático de Argentina</title>
                <path
                  d="M75 12 91 8 104 14 118 11 127 21 141 22 145 34 159 42 153 54 164 66 157 79 168 92 160 105 166 118 156 132 161 146 150 160 155 175 145 190 148 205 139 220 140 237 130 252 130 270 121 285 119 303 111 321 108 339 100 356 97 375 89 392 84 410 77 428 74 446 67 461 61 449 57 433 51 419 49 402 44 386 43 369 37 352 36 335 31 319 32 301 27 285 30 268 25 252 31 237 27 221 34 206 31 190 38 176 35 161 43 147 40 132 48 119 44 103 53 91 49 77 59 65 57 52 66 42 64 30 73 23Z"
                  fill="currentColor"
                />
                <path d="M77 466 89 463 98 468 91 475 80 477Z" fill="currentColor" />
              </svg>
              {REGIONS.map(region => (
                <button
                  key={region.slug}
                  type="button"
                  className={'province-map-pin' + (selectedRegion === region.slug ? ' is-active' : '')}
                  style={{ left: region.pin.left, top: region.pin.top }}
                  aria-label={'Seleccionar región ' + region.label}
                  aria-pressed={selectedRegion === region.slug}
                  onClick={() => selectRegion(region.slug)}
                >
                  <span className="province-map-pin-dot" aria-hidden="true" />
                  <span className="province-map-pin-label" aria-hidden="true">{region.label}</span>
                </button>
              ))}
            </div>
            <p className="province-map-caption">Argentina, región por región</p>
          </aside>

          <div className="province-destinations">
            <div className="province-destinations-heading" aria-live="polite" aria-atomic="true">
              <div>
                <h3>Destinos destacados</h3>
                <p>{activeRegion ? 'Recorré ' + activeRegion.label + ' a través de sus provincias.' : 'Elegí un destino y descubrí sus historias.'}</p>
              </div>
              <span className="province-destinations-count">
                {visibleDestinations.length} {visibleDestinations.length === 1 ? 'destino' : 'destinos'}
              </span>
            </div>

            <div className="province-destination-grid">
              {shownDestinations.map(destination => (
                <Link
                  key={destination.province.slug}
                  href={'/categoria/' + destination.province.slug}
                  className="province-destination-card"
                  aria-label={'Explorar ' + destination.province.displayName}
                >
                  <span className={'province-destination-image region-' + destination.region.slug}>
                    {destination.image ? (
                      <Image
                        src={destination.image}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 32vw"
                        unoptimized
                      />
                    ) : (
                      <span className="province-destination-art" aria-hidden="true">
                        <MapPinIcon />
                        <span>{destination.region.label}</span>
                      </span>
                    )}
                    <span className="province-destination-image-shade" aria-hidden="true" />
                  </span>
                  <span className="province-destination-info">
                    <span className="province-destination-title">{destination.province.name}</span>
                    <span className="province-destination-meta">
                      {destination.count > 0
                        ? destination.count + (destination.count === 1 ? ' historia' : ' historias')
                        : 'Conocé el destino'}
                      <span aria-hidden="true">→</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <button
              type="button"
              className="province-all-toggle"
              aria-expanded={showAll}
              onClick={() => setShowAll(current => !current)}
            >
              {toggleLabel}
              <span aria-hidden="true">{showAll ? '−' : '→'}</span>
            </button>

            {showAll && (
              <nav className="province-all-list" aria-label="Todas las provincias">
                {visibleDestinations.map(destination => (
                  <Link
                    key={destination.province.slug}
                    href={'/categoria/' + destination.province.slug}
                    className="province-all-link"
                    aria-label={'Explorar ' + destination.province.displayName}
                  >
                    <span>{destination.province.name}</span>
                    {destination.count > 0 && <span>{destination.count}</span>}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
