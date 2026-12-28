import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ProjectItem } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';

interface DemoProps {
  project: ProjectItem;
  /** The demo on screen now. It rises over the one it replaces. */
  active: boolean;
  /** The one it replaces, which stays underneath until it is covered. */
  under: boolean;
  playing: boolean;
}

export function Demo({ project, active, under, playing }: DemoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;
    if (!playing) {
      video.pause();
      return;
    }
    const play = () => {
      // The file is requested here, once its project has stayed on screen for a moment.
      if (!video.src) video.src = project.video;
      video.muted = true;
      void video.play().catch(() => {});
    };
    const timer = window.setTimeout(play, 450);
    // Low Power Mode refuses autoplay until the first touch.
    window.addEventListener('touchend', play, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('touchend', play);
    };
  }, [playing, project.video]);

  return (
    <div
      className={`demo${active ? ' is-active' : under ? ' is-under' : ''}`}
      style={{ '--zoom': project.zoom ?? 1 } as CSSProperties}
      aria-hidden={!active}
    >
      <img src={project.image} alt={project.imageAlt} width={1440} height={900} loading="lazy" decoding="async" />
      <video
        ref={videoRef}
        className={started ? 'is-started' : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setStarted(true)}
      />
    </div>
  );
}
