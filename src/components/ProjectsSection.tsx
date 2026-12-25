import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { ArrowUpRightIcon } from './Icons';
import { ProjectPlate } from './ProjectPlate';

const NAV_H = 60;
const REST_RATIO = 0.08;

function MysteryScramble() {
  const GLYPHS = '░▒▓█#?=/_:*+·0123456789ABCDEF';
  const makeLine = (len: number) =>
    Array.from({ length: len }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');

  const [lines, setLines] = useState<[string, string]>(() => [
    '▓▒░█??·0x4F_▒▓░?██/==·░▒▓9A*#·?█▒░░▓?F2_',
    '░?██▒·=7C_▓░?+█▒*░·/D3▓?▒░█·A0_▒?▓█░·6E',
  ]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setLines(([l1, l2]) => {
        const mutate = (str: string) => {
          const arr = str.split('');
          const flips = 4 + Math.floor(Math.random() * 5);
          for (let i = 0; i < flips; i += 1) {
            const idx = Math.floor(Math.random() * arr.length);
            arr[idx] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          return arr.join('');
        };
        return [
          Math.random() < 0.08 ? makeLine(40) : mutate(l1),
          mutate(l2),
        ];
      });
    }, 85);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="work-mystery-text mono" aria-hidden="true">
      <span>{lines[0]}</span>
      <span>{lines[1]}</span>
    </div>
  );
}

function ProjectMedia({
  project,
  isActive,
  eager,
  preloadMode,
}: {
  project: ProjectItem;
  isActive: boolean;
  eager?: boolean;
  preloadMode?: 'auto' | 'metadata' | 'none';
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cancelledRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const wantPlayback = isActive || isHovered;

  const tryPlay = useCallback((restart = false) => {
    const vid = videoRef.current;
    if (!vid || !project.video) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // Enforce muted/playsinline DOM attributes directly for iOS Safari & Android Chrome
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    if (restart) {
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }
    }

    const p = vid.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (!cancelledRef.current) setIsPlaying(true);
      }).catch(() => {
        // Low Power Mode or strict mobile autoplay gate; retry on next interaction
      });
    }
  }, [project.video]);

  useEffect(() => {
    const vid = videoRef.current;
    cancelledRef.current = false;
    if (!vid || !project.video) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !wantPlayback) {
      cancelledRef.current = true;
      setIsPlaying(false);
      setProgress(0);
      vid.pause();
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }
      return;
    }

    tryPlay();

    return () => {
      cancelledRef.current = true;
    };
  }, [project.video, wantPlayback, tryPlay]);

  // Keep retry listener active until playback actually starts (helps iOS Low Power Mode & slow cellular)
  useEffect(() => {
    if (!project.video || !wantPlayback || isPlaying) return;
    const onUnlock = () => tryPlay();
    window.addEventListener('touchstart', onUnlock, { passive: true });
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onUnlock);
      window.removeEventListener('pointerdown', onUnlock);
    };
  }, [project.video, wantPlayback, isPlaying, tryPlay]);

  if (!project.image) {
    return <ProjectPlate project={project} />;
  }

  return (
    <div
      className="work-media__frame"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => tryPlay(isPlaying)}
    >
      <img
        src={project.image}
        alt={project.imageAlt ?? `${project.name} screenshot`}
        width={1440}
        height={900}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {project.video && (
        <video
          ref={videoRef}
          className={`work-media__video${isPlaying ? ' is-playing' : ''}`}
          src={project.video}
          poster={project.image}
          muted
          loop
          playsInline
          autoPlay={wantPlayback}
          preload={preloadMode ?? (eager || isActive ? 'auto' : 'metadata')}
          aria-hidden="true"
          onCanPlay={() => {
            if (wantPlayback && !isPlaying) tryPlay();
          }}
          onPlaying={() => {
            if (wantPlayback && !cancelledRef.current) setIsPlaying(true);
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (wantPlayback && !cancelledRef.current && v.currentTime > 0.02 && !isPlaying) {
              setIsPlaying(true);
            }
            if (v.duration > 0) setProgress(v.currentTime / v.duration);
          }}
        />
      )}
      {project.video && isPlaying && (
        <span className="work-media__progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${progress})` }} />
        </span>
      )}
    </div>
  );
}

export function ProjectsSection() {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const mobileRunwayRef = useRef<HTMLDivElement | null>(null);
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pinRef = useRef<{ targetY: number; expiresAt: number } | null>(null);
  const dismissedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 900
  );
  const [isOpen, setIsOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(-1);
  const [scrollRatio, setScrollRatio] = useState(0);

  // Track breakpoint cleanly so hidden desktop/mobile media isn't double-rendered
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Batched Range measurement for centered desktop resting index
  const updateRestCenter = useCallback(() => {
    const stage = stageRef.current;
    const list = listRef.current;
    if (!stage || !list || isMobile) {
      stage?.style.removeProperty('--rest-x');
      return;
    }
    if (isOpen) return;

    const listRect = list.getBoundingClientRect();
    let maxRight = listRect.left;
    const names = list.querySelectorAll<HTMLElement>('.work-row__name');
    names.forEach((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i += 1) {
        if (rects[i].right > maxRight) maxRight = rects[i].right;
      }
    });

    const inkW = Math.max(0, maxRight - listRect.left);
    if (inkW < 120) return;
    const padLeft = parseFloat(getComputedStyle(list).left) || 72;
    const targetX = Math.round((stage.clientWidth - inkW) / 2 - padLeft);
    stage.style.setProperty('--rest-x', `${targetX}px`);
  }, [isMobile, isOpen]);

  // Unified native sticky scroll runway for BOTH desktop AND mobile!
  useEffect(() => {
    let rafId = 0;

    const cancelPin = () => {
      pinRef.current = null;
    };

    const syncFromScroll = () => {
      rafId = 0;
      const runway = isMobile ? mobileRunwayRef.current : runwayRef.current;
      if (!runway) return;

      const stageH = isMobile && mobileStageRef.current
        ? mobileStageRef.current.offsetHeight
        : window.innerHeight - NAV_H;
      const rect = runway.getBoundingClientRect();
      const totalTravel = Math.max(1, runway.offsetHeight - stageH);
      const scrolled = NAV_H - rect.top;
      const ratio = Math.min(1, Math.max(0, scrolled / totalTravel));
      setScrollRatio(ratio);

      const pin = pinRef.current;
      if (pin) {
        if (Math.abs(window.scrollY - pin.targetY) < 24 || performance.now() >= pin.expiresAt) {
          pinRef.current = null;
        }
        return;
      }

      if (scrolled < -20) {
        dismissedRef.current = false;
        setIsOpen(false);
        return;
      }

      if (scrolled >= totalTravel) {
        setIsOpen(true);
        setActiveIdx((cur) => {
          const last = PROJECTS.length - 1;
          if (cur !== last) setPrevIdx(cur);
          return last;
        });
        return;
      }

      if (ratio < REST_RATIO) {
        dismissedRef.current = false;
        setIsOpen(false);
      } else if (!dismissedRef.current) {
        setIsOpen(true);
        const mapped = Math.min(
          PROJECTS.length - 1,
          Math.floor(((ratio - REST_RATIO) / (1 - REST_RATIO)) * PROJECTS.length)
        );
        setActiveIdx((cur) => {
          if (cur !== mapped) setPrevIdx(cur);
          return mapped;
        });
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', cancelPin, { passive: true });
    window.addEventListener('wheel', cancelPin, { passive: true });
    window.addEventListener('touchstart', cancelPin, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', cancelPin);
      window.removeEventListener('wheel', cancelPin);
      window.removeEventListener('touchstart', cancelPin);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) return;
    let resizeTimer = 0;
    const onResize = () => {
      document.documentElement.classList.add('is-resizing');
      updateRestCenter();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('is-resizing');
        updateRestCenter();
      }, 120);
    };

    updateRestCenter();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateRestCenter);
    }
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [isMobile, updateRestCenter]);

  const selectProject = (idx: number, moveFocus = false) => {
    const clamped = Math.max(0, Math.min(PROJECTS.length - 1, idx));
    dismissedRef.current = false;
    if (clamped !== activeIdx) setPrevIdx(activeIdx);
    setActiveIdx(clamped);
    setIsOpen(true);

    if (moveFocus) {
      rowRefs.current[clamped]?.focus({ preventScroll: true });
    }

    const runway = isMobile ? mobileRunwayRef.current : runwayRef.current;
    if (runway) {
      const stageH = isMobile && mobileStageRef.current
        ? mobileStageRef.current.offsetHeight
        : window.innerHeight - NAV_H;
      const totalTravel = Math.max(1, runway.offsetHeight - stageH);
      const bandCenter = (clamped + 0.5) / PROJECTS.length;
      const targetRatio = REST_RATIO + bandCenter * (1 - REST_RATIO);
      setScrollRatio(targetRatio);
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY - NAV_H;
      const targetY = Math.round(runwayTop + targetRatio * totalTravel);
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const useInstant = prefersReduced || (isMobile && Math.abs(clamped - activeIdx) > 1);
      pinRef.current = useInstant ? null : { targetY, expiresAt: performance.now() + 1800 };
      window.scrollTo({
        top: targetY,
        behavior: useInstant ? ('instant' as ScrollBehavior) : 'smooth',
      });
    }
  };

  const handleListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectProject(isOpen ? Math.min(PROJECTS.length - 1, activeIdx + 1) : 0, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen && activeIdx > 0) {
        selectProject(activeIdx - 1, true);
      } else {
        dismissedRef.current = true;
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      dismissedRef.current = true;
      setIsOpen(false);
    }
  };

  const onMobileTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
  };

  const onMobileTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      selectProject(dx < 0 ? activeIdx + 1 : activeIdx - 1);
    }
  };

  const activeProject = PROJECTS[activeIdx];

  return (
    <section id="work" className="work-section" aria-label="Selected work">
      <div className="sr-only" aria-live="polite">
        {isOpen
          ? `Showing project ${activeIdx + 1} of ${PROJECTS.length}: ${activeProject.name}`
          : 'Selected work index'}
      </div>

      {!isMobile ? (
        <div className="work-runway" ref={runwayRef}>
          <div
            ref={stageRef}
            className={`work-stage${isOpen ? ' is-open' : ''}`}
          >
            <div className="work-left">
              <div className="work-head">
                <h2 className="work-heading">Selected work</h2>
                <p className="work-hint">
                  Scroll or select a project to inspect
                </p>
              </div>

              <ul
                className="work-list"
                ref={listRef}
                aria-label="Projects"
                onKeyDown={handleListKeyDown}
              >
                {PROJECTS.map((project, i) => {
                  const isCurrent = isOpen && i === activeIdx;
                  return (
                    <li key={project.id}>
                      <button
                        ref={(el) => {
                          rowRefs.current[i] = el;
                        }}
                        type="button"
                        className="work-row"
                        aria-current={isCurrent ? 'true' : undefined}
                        tabIndex={isOpen ? (isCurrent ? 0 : -1) : i === 0 ? 0 : -1}
                        onClick={() => selectProject(i)}
                      >
                        <span className="work-row__grid">
                          <span className="work-row__num mono">{project.ordinal}</span>
                          <span className="work-row__content">
                            <span className="work-row__name">{project.name}</span>
                            {project.short && (
                              <span className="work-row__sub-wrap">
                                <span className="work-row__sub-inner">
                                  <span className="work-row__sub">{project.short}</span>
                                </span>
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="work-panel" aria-label="Selected project preview">
              <div className={`work-card${activeProject.id === 'coming-soon' ? ' is-mystery' : ''}`}>
                <div className="work-media">
                  {PROJECTS.map((project, i) => {
                    const active = i === activeIdx;
                    const prev = i === prevIdx && i !== activeIdx;
                    return (
                      <div
                        key={project.id}
                        className={`work-media__layer${active ? ' is-active' : ''}${prev ? ' is-prev' : ''}`}
                        aria-hidden={!active}
                      >
                        <ProjectMedia
                          project={project}
                          isActive={isOpen && active}
                          eager={i < 2}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="work-copy">
                  {PROJECTS.map((project, i) => {
                    const active = i === activeIdx;
                    const prev = i === prevIdx && i !== activeIdx;
                    const tabIdx = active && isOpen ? undefined : -1;
                    return (
                      <article
                        key={project.id}
                        className={`work-copy__layer${active ? ' is-active' : ''}${prev ? ' is-prev' : ''}`}
                        aria-hidden={!active}
                      >
                        <div>
                          <h3 className="work-copy__title">{project.name}</h3>
                          {project.id === 'coming-soon' ? (
                            <MysteryScramble />
                          ) : (
                            project.description && (
                              <p className="work-copy__desc">{project.description}</p>
                            )
                          )}
                        </div>
                        {(project.stack || project.githubUrl || project.secondaryUrl) && (
                          <div className="work-copy__foot">
                            {project.stack && <span className="work-copy__stack">{project.stack}</span>}
                            <div className="work-copy__links">
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="u-link u-link--light"
                                  tabIndex={tabIdx}
                                >
                                  <span>Source</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}
                              {project.secondaryUrl && (
                                <a
                                  href={project.secondaryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="u-link u-link--light"
                                  tabIndex={tabIdx}
                                >
                                  <span>{project.secondaryLabel}</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        /* Mobile Sticky Index-to-Card Showcase (true CSS Grid — zero overlap possible at any height) */
        <div className="work-m-runway" ref={mobileRunwayRef}>
          <div className="work-m-snaps" aria-hidden="true">
            <span className="work-m-snap" style={{ top: '0px' }} />
            {PROJECTS.map((project, i) => {
              const bandCenter = (i + 0.5) / PROJECTS.length;
              const snapRatio = REST_RATIO + bandCenter * (1 - REST_RATIO);
              return (
                <span
                  key={project.id}
                  className="work-m-snap"
                  style={{ top: `calc((100% - (100svh - ${NAV_H}px)) * ${snapRatio.toFixed(4)})` }}
                />
              );
            })}
          </div>

          <div ref={mobileStageRef} className={`work-m-stage${isOpen ? ' is-open' : ''}`}>
            <div className="work-m-top">
              <div className="work-m-head">
                <h2 className="work-m-heading">Selected work</h2>
                <span className="work-m-counter mono" aria-hidden={!isOpen}>
                  {String(activeIdx + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>

              <div className="work-m-progress" aria-hidden="true">
                <i style={{ transform: `scaleX(${isOpen ? Math.max(1 / PROJECTS.length, scrollRatio) : 0})` }} />
              </div>
            </div>

            <div className="work-m-card-slot">
              <div
                className={`work-m-card${activeProject.id === 'coming-soon' ? ' is-mystery' : ''}`}
                onTouchStart={onMobileTouchStart}
                onTouchEnd={onMobileTouchEnd}
              >
                <div className="work-m-media">
                  {PROJECTS.map((project, i) => {
                    const active = i === activeIdx;
                    const prev = i === prevIdx && i !== activeIdx;
                    return (
                      <div
                        key={project.id}
                        className={`work-media__layer${active ? ' is-active' : ''}${prev ? ' is-prev' : ''}`}
                        aria-hidden={!active}
                      >
                        <ProjectMedia
                          project={project}
                          isActive={isOpen && active}
                          eager={i < 2 || Math.abs(i - activeIdx) <= 1}
                          preloadMode={
                            active
                              ? 'auto'
                              : Math.abs(i - activeIdx) <= 1
                                ? 'metadata'
                                : 'none'
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="work-m-copy">
                  {PROJECTS.map((project, i) => {
                    const active = i === activeIdx;
                    const prev = i === prevIdx && i !== activeIdx;
                    const tabIdx = active && isOpen ? undefined : -1;
                    return (
                      <article
                        key={project.id}
                        className={`work-m-copy__layer${active ? ' is-active' : ''}${prev ? ' is-prev' : ''}`}
                        aria-hidden={!active}
                      >
                        <div>
                          <h3 className="work-m-title">{project.name}</h3>
                          {project.id === 'coming-soon' ? (
                            <MysteryScramble />
                          ) : (
                            project.short && (
                              <p className="work-m-desc">{project.short}</p>
                            )
                          )}
                        </div>

                        {(project.stack || project.githubUrl || project.secondaryUrl) && (
                          <div className="work-m-foot">
                            {project.stack && <span className="work-copy__stack">{project.stack}</span>}
                            <div className="work-copy__links">
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="u-link u-link--light"
                                  tabIndex={tabIdx}
                                >
                                  <span>Source</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}
                              {project.secondaryUrl && (
                                <a
                                  href={project.secondaryUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="u-link u-link--light"
                                  tabIndex={tabIdx}
                                >
                                  <span>{project.secondaryLabel}</span>
                                  <ArrowUpRightIcon />
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="work-m-list-slot">
              <ul className="work-m-list" aria-label="Projects" onKeyDown={handleListKeyDown}>
                {PROJECTS.map((project, i) => {
                  const isCurrent = isOpen && i === activeIdx;
                  return (
                    <li key={project.id}>
                      <button
                        ref={(el) => {
                          rowRefs.current[i] = el;
                        }}
                        type="button"
                        className="work-m-row"
                        aria-current={isCurrent ? 'true' : undefined}
                        onClick={() => selectProject(i)}
                      >
                        <span className="work-m-row__num mono">{project.ordinal}</span>
                        <span className="work-m-row__name">{project.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="work-m-hint mono" aria-hidden="true">
              {isOpen ? 'Swipe card or tap any title' : 'Scroll or tap a project to inspect'}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
