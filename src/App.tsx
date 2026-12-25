import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { EducationSection } from './components/EducationSection';
import { ContactFooter } from './components/ContactFooter';

const SECTION_IDS = ['about', 'education', 'experience', 'work', 'contact'] as const;

export function App() {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    let rafId = 0;
    let offsets: Array<{ id: string; top: number }> = [];

    const measureOffsets = () => {
      offsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity };
      });
    };

    const update = () => {
      rafId = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      // Ensure Contact highlights cleanly near bottom even when shorter than viewport
      if (maxScroll > 0 && window.scrollY >= maxScroll - 40) {
        setActiveSection('contact');
        return;
      }

      const marker = window.scrollY + 200;
      let current = '';
      for (const entry of offsets) {
        if (entry.top <= marker) current = entry.id;
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measureOffsets();
      update();
    };

    measureOffsets();
    update();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureOffsets();
        update();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <a href="#about" className="skip-link">
        Skip to content
      </a>

      <Header activeSection={activeSection} />

      <main>
        <Hero />
        <AboutSection />
        <EducationSection />
        <ExperienceSection />
        <ProjectsSection />
      </main>

      <ContactFooter />
    </>
  );
}

export default App;
