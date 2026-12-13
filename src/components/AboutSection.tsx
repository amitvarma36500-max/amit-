import { Code2, Cpu, Layers } from 'lucide-react';
import { useState } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';
import { TiltCard3D } from './TiltCard3D';

const PILLARS = [
  {
    icon: Code2,
    title: 'Modern Web Engineering',
    detail: 'Accessible, responsive interfaces built with semantic HTML5, CSS3, JavaScript, and React.js.',
  },
  {
    icon: Cpu,
    title: 'Software Architecture',
    detail: 'Structured problem solving and backend systems engineered with Python, Java, and MySQL.',
  },
  {
    icon: Layers,
    title: 'Interactive UI/UX Craft',
    detail: 'Thoughtful typography, spatial 3D motion, and clear layouts that serve real users.',
  },
];

export function AboutSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="about" className="py-20 sm:py-24 relative scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: 3D Animated Profile Card */}
          <div className="lg:col-span-5 flex items-stretch">
            <TiltCard3D className="glass-surface rounded-2xl p-5 w-full flex flex-col justify-between">
              <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#070B1A] border border-slate-800/80">
                {!imgError ? (
                  <img
                    src={DEVELOPER_PROFILE.portraitImage}
                    alt={`${DEVELOPER_PROFILE.name} — ${DEVELOPER_PROFILE.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0a1128] to-violet-950/60 p-6 text-center">
                    <span className="font-display text-4xl font-bold text-sky-300">AV</span>
                    <span className="text-sm text-slate-400 mt-2">{DEVELOPER_PROFILE.name}</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040712]/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-display text-lg font-bold text-slate-50">
                    {DEVELOPER_PROFILE.name}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-2">
                    <span>{DEVELOPER_PROFILE.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{DEVELOPER_PROFILE.location}</span>
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-xs text-slate-400">
                <span>{DEVELOPER_PROFILE.availability}</span>
              </div>
            </TiltCard3D>
          </div>

          {/* Right: Developer Journey & Mindset */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-sky-300">About Me</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
                {DEVELOPER_PROFILE.about.headline}
              </h2>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-[68ch]">
              {DEVELOPER_PROFILE.about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="space-y-2">
                    <div className="w-9 h-9 rounded-lg border border-slate-700/70 bg-slate-900/70 flex items-center justify-center text-sky-300">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-100">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{pillar.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
