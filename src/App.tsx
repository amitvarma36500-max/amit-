import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { TimelineSection } from './components/TimelineSection';
import { prefersReducedMotion } from './utils/webgl';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const container = mainRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]');
      sections.forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0.92, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-[#040712] text-slate-100 relative">
      <CustomCursor />
      <Navbar />

      <main ref={mainRef} className="relative">
        <HeroSection />

        <div className="border-t border-slate-800/60" data-gsap-reveal>
          <AboutSection />
        </div>

        <div className="border-t border-slate-800/60" data-gsap-reveal>
          <SkillsSection />
        </div>

        <div className="border-t border-slate-800/60" data-gsap-reveal>
          <ProjectsSection />
        </div>

        <div className="border-t border-slate-800/60" data-gsap-reveal>
          <TimelineSection />
        </div>

        <div className="border-t border-slate-800/60" data-gsap-reveal>
          <ContactSection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
