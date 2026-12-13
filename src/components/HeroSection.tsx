import { ArrowDownRight, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { prefersReducedMotion } from '../utils/webgl';
import { HeroWorkspace3D } from './HeroWorkspace3D';

export function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % DEVELOPER_PROFILE.roles.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, [reducedMotion]);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative min-h-screen flex flex-col justify-center pt-24 pb-12 overflow-hidden"
    >
      {/* Subtle obsidian-navy-violet atmospheric gradient field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 75% 32%, rgba(56, 189, 248, 0.12) 0%, rgba(99, 102, 241, 0.08) 45%, transparent 80%), radial-gradient(45% 45% at 18% 72%, rgba(139, 92, 246, 0.1) 0%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
          {/* Left Column: Primary Typography & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-sky-300 tracking-wide">
                {DEVELOPER_PROFILE.title}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-50 text-balance leading-[1.08]">
                {DEVELOPER_PROFILE.name}
              </h1>

              {/* Animated Role Rotator */}
              <div className="h-8 flex items-center text-base sm:text-lg text-slate-300 font-medium pt-1">
                <span className="text-slate-400 mr-2">Focus:</span>
                <div className="relative overflow-hidden h-7 flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={DEVELOPER_PROFILE.roles[roleIndex]}
                      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="text-violet-300 font-semibold whitespace-nowrap"
                    >
                      {DEVELOPER_PROFILE.roles[roleIndex]}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <p className="font-display text-xl sm:text-2xl font-medium text-slate-200 leading-snug max-w-xl text-balance">
              &ldquo;{DEVELOPER_PROFILE.tagline}&rdquo;
            </p>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl">
              {DEVELOPER_PROFILE.heroIntro}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('#projects')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                Explore My Work
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#contact')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-700/80 bg-[#0A1024] hover:border-violet-400/60 hover:text-sky-300 text-slate-100 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <Mail className="w-4 h-4" />
                Contact Me
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Developer Workspace */}
          <div className="lg:col-span-6 flex items-stretch">
            <HeroWorkspace3D />
          </div>
        </div>

        {/* Full-width Metric Strip below the hero split */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {DEVELOPER_PROFILE.about.metrics.map((item) => (
            <div key={item.label} className="flex items-baseline gap-3">
              <span className="font-display font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-50">
                {item.value}
              </span>
              <span className="text-sm text-slate-400">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
