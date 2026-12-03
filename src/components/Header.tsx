'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import styles from './Header.module.css';
import type { NavigationItem } from '@/lib/content';

interface NavItem {
  label: string;
  href: string;
}

export default function Header({ navigation }: { navigation: NavigationItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [provincesOpen, setProvincesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const provinceMenuRef = useRef<HTMLDivElement>(null);

  const sectionItems = navigation.filter(item => item.section === 'topics');
  const provinceItems = navigation.filter(item => item.section === 'provinces');
  const provinceActive = provinceItems.some(item => isActive(item.href));

  function isActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  }

  function closeMenus() {
    setMenuOpen(false);
    setProvincesOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setProvincesOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  useEffect(() => {
    if (!provincesOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!provinceMenuRef.current?.contains(event.target as Node)) setProvincesOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
    };
  }, [provincesOpen]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?s=${encodeURIComponent(searchQuery.trim())}`);
      closeMenus();
    }
  };

  const renderLink = (item: NavItem, index: number, className: string) => (
    <li key={`${item.href}-${index}`} className={styles.navItem}>
      <Link
        href={item.href}
        onClick={closeMenus}
        aria-current={isActive(item.href) ? 'page' : undefined}
        className={`${className} ${isActive(item.href) ? styles.navLinkActive : ''}`}
      >
        {item.label}
      </Link>
    </li>
  );

  return (
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : styles.headerNotScrolled}`}>
      <div className={styles.accentBar} />

      <div className={styles.logoBar}>
        <div className={styles.logoContainer}>
          <Link href="/" className={styles.logoLink} onClick={closeMenus}>
            <Image
              src="/logo-tc.png"
              alt="Turismo Cultural"
              width={220}
              height={65}
              priority
              style={{ height: 'auto', width: 'auto', maxHeight: 65, maxWidth: 220 }}
            />
          </Link>

          <div className={styles.rightSection}>
            <form onSubmit={handleSearch} className={styles.searchForm} role="search">
              <input
                type="search"
                placeholder="Buscar en el sitio"
                aria-label="Buscar artículos"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                className={styles.searchInput}
              />
              <button type="submit" aria-label="Buscar" className={styles.searchBtn}>
                <MagnifyingGlassIcon className="icon icon-xs" aria-hidden="true" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(open => !open);
                setProvincesOpen(false);
              }}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
              aria-controls="site-navigation"
              className={`${styles.mobileToggle} ${menuOpen ? styles.mobileToggleOpen : ''}`}
            >
              <span className={styles.menuIcon} aria-hidden="true"><span /><span /><span /></span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="site-navigation"
        className={`${styles.navBar} ${menuOpen ? styles.navBarOpen : styles.navBarClosed}`}
      >
        <div className={styles.navContainer}>
          <div className={`${styles.navRowWrapper} ${menuOpen ? styles.navRowWrapperVisible : ''}`}>
            <nav aria-label="Secciones principales" className={styles.primaryNav}>
              <ul className={styles.navList}>
                {sectionItems.map((item, index) => renderLink(item, index, styles.navLink))}
              </ul>
            </nav>

            {provinceItems.length > 0 && (
              <div className={styles.provinceMenu} ref={provinceMenuRef}>
                <button
                  type="button"
                  className={`${styles.provinceTrigger} ${provincesOpen ? styles.provinceTriggerOpen : ''} ${provinceActive ? styles.provinceTriggerActive : ''}`}
                  onClick={() => setProvincesOpen(open => !open)}
                  aria-expanded={provincesOpen}
                  aria-controls="province-navigation"
                >
                  <span>Provincias</span>
                  <span className={styles.chevron} aria-hidden="true" />
                </button>

                {provincesOpen && (
                  <nav id="province-navigation" aria-label="Provincias argentinas" className={styles.provincePanel}>
                    <ul className={styles.provinceGrid}>
                      {provinceItems.map((item, index) => renderLink(item, index, styles.provinceLink))}
                    </ul>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
