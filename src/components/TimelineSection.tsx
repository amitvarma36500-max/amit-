import { Award, Briefcase, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { TIMELINE_DATA, type TimelineEntry } from '../data/portfolioData';
import { prefersReducedMotion } from '../utils/webgl';

function getEntryIcon(type: TimelineEntry['type']) {
  if (type === 'Experience') return Briefcase;
  if (type === 'Certification') return Award;
  return GraduationCap;
}

export function TimelineSection() {
  const reducedMotion = prefersReducedMotion();

  return (
    <section id="journey" className="py-20 sm:py-24 relative scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-sky-300">Experience &amp; Education</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
            Learning, Building &amp; Engineering Journey
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Academic foundations, specialized engineering training, and practical full-stack product delivery.
          </p>
        </div>

        <div className="relative pl-6 sm:pl-10 space-y-8">
          {/* Vertical hairline timeline track */}
          <div
            aria-hidden="true"
            className="absolute left-3 sm:left-4 top-2 bottom-2 w-px bg-gradient-to-b from-sky-400/60 via-violet-500/40 to-transparent"
          />

          {TIMELINE_DATA.map((entry, idx) => {
            const Icon = getEntryIcon(entry.type);
            return (
              <motion.article
                key={entry.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: reducedMotion ? 0 : idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                {/* Timeline node icon */}
                <div className="absolute -left-6 sm:-left-10 top-5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#080E21] border border-sky-400/50 flex items-center justify-center text-sky-300 shadow-md shadow-sky-500/10">
                  <Icon className="w-3.5 h-3.5" />
                </div>

                <div className="glass-surface rounded-2xl p-6 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-sky-300 font-medium">{entry.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.location}</span>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-violet-300">
                      {entry.period}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-50">
                    {entry.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed max-w-[70ch]">
                    {entry.description}
                  </p>

                  <ul className="space-y-1.5 pt-2 border-t border-slate-800/80">
                    {entry.outcomes.map((outcome, i) => (
                      <li
                        key={i}
                        className="text-xs sm:text-sm text-slate-400 leading-relaxed flex items-start gap-2.5"
                      >
                        <span className="text-sky-400 select-none" aria-hidden="true">
                          —
                        </span>
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
