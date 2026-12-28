import { useEffect, useRef, useState } from 'react';
import { SITE } from '../data/portfolio';
import { ArrowUpRightIcon } from './Icons';

interface HeaderProps {
  activeSection: string;
}

export function Header({ activeSection }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  // Direct DOM transform update through a ref, so scrolling never re-renders React
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Mobile drawer: inert background, focus trap, Escape dismiss + focus return
  useEffect(() => {
    const main = document.querySelector('main');
    const footer = document.querySelector('footer');
    if (!menuOpen) {
      document.body.style.overflow = '';
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
      return;
    }

    document.body.style.overflow = 'hidden';
    main?.setAttribute('inert', '');
    footer?.setAttribute('inert', '');

    const firstLink = drawerRef.current?.querySelector<HTMLElement>('a[href]');
    firstLink?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = [
          menuBtnRef.current,
          ...Array.from(drawerRef.current.querySelectorAll<HTMLElement>('a[href]')),
        ].filter(Boolean) as HTMLElement[];
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      main?.removeAttribute('inert');
      footer?.removeAttribute('inert');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="site-header band--black">
      <div className="site-header__inner">
        <a
          href="#top"
          className="site-header__brand fill"
          onClick={() => setMenuOpen(false)}
        >
          {SITE.fullName}
        </a>

        <nav className="site-header__nav" aria-label="Primary">
          {SITE.nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`site-header__link fill${activeSection === item.id ? ' is-active' : ''}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-header__right">
          <a
            href={SITE.resumePath}
            className="site-header__resume fill"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Résumé</span>
            <ArrowUpRightIcon />
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            className="site-header__menu-btn fill"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      <div
        ref={progressRef}
        className="site-header__progress"
        aria-hidden="true"
      />

      {menuOpen && (
        <nav
          id="mobile-nav"
          ref={drawerRef}
          className="mobile-drawer"
          aria-label="Mobile navigation"
        >
          {SITE.nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`mobile-drawer__link fill${activeSection === item.id ? ' is-active' : ''}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a
            href={SITE.resumePath}
            className="mobile-drawer__link fill"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            <span>Résumé</span>
            <ArrowUpRightIcon />
          </a>
        </nav>
      )}
    </header>
  );
}
