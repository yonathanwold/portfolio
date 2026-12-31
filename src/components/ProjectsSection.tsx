import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { Demo } from './Demo';
import { ArrowUpRightIcon } from './Icons';
import { SectionHeading } from './SectionHeading';

const STACKED = '(max-width: 900px)';
/** Share of the scroll spent moving the list from the middle to the left. */
const DOCK = 0.09;
/** How large the list is before it docks. */
const OPEN_SCALE = 1.3;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function ProjectsSection() {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const rowRefs = useRef<Array<HTMLAnchorElement | HTMLButtonElement | null>>([]);
  const nameRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const introRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [[activeIdx, underIdx], setPair] = useState<[number, number]>([0, -1]);
  const [docked, setDocked] = useState(false);
  /** The project that the scroll position points at. */
  const scrolledRef = useRef(0);
  const [inView, setInView] = useState(false);

  const show = (next: number) => setPair((pair) => (pair[0] === next ? pair : [next, pair[0]]));

  /*
   * Native scrolling drives everything. On wide screens the stage is pinned: the list starts
   * large in the middle, moves to the left, then steps through the projects. On narrow ones only
   * the demo is pinned, and the row passing beneath it is the active one.
   */
  useEffect(() => {
    const stacked = window.matchMedia(STACKED);
    let rafId = 0;

    const sync = () => {
      rafId = 0;
      const runway = runwayRef.current;
      const stage = stageRef.current;
      const media = mediaRef.current;
      const list = listRef.current;
      if (!runway || !stage || !media || !list) return;

      let next = 0;
      if (stacked.matches) {
        list.style.transform = '';
        const bottom = media.getBoundingClientRect().bottom;
        const line = bottom + (window.innerHeight - bottom) * 0.34;
        rowRefs.current.forEach((row, i) => {
          if (row && row.getBoundingClientRect().top <= line) next = i;
        });
        setDocked(true);
      } else {
        const travel = Math.max(1, runway.offsetHeight - stage.offsetHeight);
        const progress = clamp((stage.getBoundingClientRect().top - runway.getBoundingClientRect().top) / travel);
        const t = prefersReducedMotion() ? 1 : clamp(progress / DOCK);
        const open = 1 - t * t * (3 - 2 * t);
        const scale = 1 + (OPEN_SCALE - 1) * open;
        const inset = nameRefs.current[0]?.offsetLeft ?? 0;
        const widest = Math.max(...introRefs.current.map((intro) => (intro ? intro.offsetLeft + intro.offsetWidth : 0))) - inset;
        list.style.setProperty('--open-width', `${widest}px`);
        const toMiddle = (stage.offsetWidth - widest * OPEN_SCALE) / 2 - inset * OPEN_SCALE;
        list.style.transform = open > 0 ? `translateX(${(toMiddle * open).toFixed(1)}px) scale(${scale.toFixed(4)})` : '';
        next = Math.min(PROJECTS.length - 1, Math.floor(clamp((progress - DOCK) / (1 - DOCK)) * PROJECTS.length));
        setDocked(t > 0.72);
      }
      scrolledRef.current = next;
      show(next);
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    };

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      schedule();
    });
    if (mediaRef.current) observer.observe(mediaRef.current);

    sync();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    void document.fonts.ready.then(schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(rafId);
    };
  }, []);

  /** Tabbing through the list moves the page, so the demo always matches the focused name. */
  const followFocus = (el: HTMLElement, i: number) => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || !el.matches(':focus-visible') || window.matchMedia(STACKED).matches) return;
    const travel = runway.offsetHeight - stage.offsetHeight;
    const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0;
    const top = runway.getBoundingClientRect().top + window.scrollY - pinnedAt;
    const progress = DOCK + ((i + 0.5) / PROJECTS.length) * (1 - DOCK);
    window.scrollTo({ top: top + progress * travel, behavior: 'instant' });
  };

  const active = PROJECTS[activeIdx];

  return (
    <section id="work" className="work band--black" aria-label="Work">
      <div ref={runwayRef} className="work__runway">
        <div ref={stageRef} className={`work__stage${docked ? ' is-docked' : ''}`}>
          <div className="work__top">
            <SectionHeading>Work</SectionHeading>
          </div>
          <div className="work__show">
            <div ref={mediaRef} className="work__media">
              {PROJECTS.map((project, i) => (
                <Demo
                  key={project.id}
                  project={project}
                  active={i === activeIdx}
                  under={i === underIdx}
                  playing={inView && docked && i === activeIdx}
                />
              ))}
              {/* The list holds the real links. This makes the demo clickable too. */}
              {active.githubUrl && (
                <a
                  className="work__media-link"
                  href={active.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="work__caption">
              <p className="work__clip">{active.clip}</p>
              <p>{active.summary}</p>
              <p className="work__stack">{active.stack}</p>
              {/* For the mouse. With the keyboard, the same links follow each name in the list. */}
              <div className="work__links">
                {active.githubUrl ? (
                  <a className="link" href={active.githubUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={`${active.name} on GitHub`}>
                    <span>GitHub</span>
                    <ArrowUpRightIcon />
                  </a>
                ) : <span>Private project</span>}
                {active.more && (
                  <a className="link" href={active.more.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={`${active.name}: ${active.more.label}`}>
                    <span>{active.more.label}</span>
                    <ArrowUpRightIcon />
                  </a>
                )}
              </div>
            </div>
          </div>

          <ul ref={listRef} className="work__list">
            {PROJECTS.map((project, i) => {
              const ProjectControl = project.githubUrl ? 'a' : 'button';
              return (
                <li key={project.id}>
                  <ProjectControl
                    ref={(el: HTMLAnchorElement | HTMLButtonElement | null) => { rowRefs.current[i] = el; }}
                    href={project.githubUrl}
                    type={project.githubUrl ? undefined : 'button'}
                    target={project.githubUrl ? '_blank' : undefined}
                    rel={project.githubUrl ? 'noopener noreferrer' : undefined}
                    className={`project fill${i === activeIdx ? ' is-active' : ''}`}
                    onClick={() => { if (!project.githubUrl) show(i); }}
                    onFocus={(e) => followFocus(e.currentTarget, i)}
                    // A name under the mouse previews its demo. The page does not move.
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse' && docked && !window.matchMedia(STACKED).matches) show(i);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse') show(scrolledRef.current);
                    }}
                  >
                    <span className="project__name">
                      <span ref={(el) => { nameRefs.current[i] = el; }}>{project.name}</span>
                      <span className="project__repo">
                        {project.githubUrl ? 'GitHub' : 'Private project'}
                        {project.githubUrl && <ArrowUpRightIcon />}
                      </span>
                    </span>
                    <span ref={(el) => { introRefs.current[i] = el; }} className="project__intro" aria-hidden="true">
                      {project.tagline}
                    </span>
                    <span className="project__tagline">{project.tagline}</span>
                    <span className="project__summary">{project.summary}</span>
                    <span className="project__stack">{project.stack}</span>
                    <span className="project__clip">{project.clip}</span>
                  </ProjectControl>
                  {project.more && (
                    <a
                      className="project__more link"
                      href={project.more.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.name}: ${project.more.label}`}
                      onFocus={(e) => followFocus(e.currentTarget, i)}
                    >
                      <span>{project.more.label}</span>
                      <ArrowUpRightIcon />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
