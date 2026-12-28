import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactFooter } from './components/ContactFooter';
import { EggNote } from './components/EggNote';
import { SITE } from './data/portfolio';
import { useEggs } from './eggs/useEggs';

export function App() {
  const [activeSection, setActiveSection] = useState('');
  const eggs = useEggs();

  // The page renders after the browser has looked for the #section in the address
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const target = document.getElementById(hash);
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    // On a reload the browser goes back to where the visitor was
    if (!target || window.scrollY > 0 || visit?.type === 'reload') return;
    void document.fonts.ready.then(() => target.scrollIntoView({ behavior: 'instant' }));
  }, []);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const atEnd = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 40;
      const marker = window.innerHeight * 0.35;
      let current = '';
      for (const { id } of SITE.nav) {
        const top = document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
        if (top <= marker) current = id;
      }
      setActiveSection(atEnd && window.scrollY > 0 ? 'contact' : current);
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <a href="#about" className="skip-link">
        Skip to content
      </a>
      <Header activeSection={activeSection} />
      <main>
        <Hero sortAsked={eggs.asked.sort} onWord={eggs.run} onSort={eggs.stop} />
        <AboutSection />
        <EducationSection undoAsked={eggs.asked.undo} />
        <ExperienceSection onNumber={(el) => eggs.run({ id: '81000' }, el)} />
        <ProjectsSection />
      </main>
      <ContactFooter
        askedCompany={eggs.asked.company}
        found={eggs.found}
        total={eggs.total}
        onScan={() => eggs.run({ id: 'scan' })}
      />
      <EggNote note={eggs.note} countRef={eggs.countRef} found={eggs.found} total={eggs.total} onStop={eggs.stop} />
    </>
  );
}

export default App;
