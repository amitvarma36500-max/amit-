import { useMemo, useState } from 'react';
import { SKILLS_DATA, type SkillItem } from '../data/portfolioData';
import { SkillsOrbit3D } from './SkillsOrbit3D';
import { TiltCard3D } from './TiltCard3D';

type SkillFilter = 'All' | SkillItem['category'];

const FILTER_OPTIONS: SkillFilter[] = [
  'All',
  'Frontend',
  'Backend & Data',
  'Design & Systems',
];

export function SkillsSection() {
  const [filter, setFilter] = useState<SkillFilter>('All');
  const [activeSkillId, setActiveSkillId] = useState<string>(SKILLS_DATA[3].id); // React.js default

  const filteredSkills = useMemo(() => {
    if (filter === 'All') return SKILLS_DATA;
    return SKILLS_DATA.filter((s) => s.category === filter);
  }, [filter]);

  const activeSkill =
    SKILLS_DATA.find((s) => s.id === activeSkillId) || SKILLS_DATA[0];

  return (
    <section id="skills" className="py-20 sm:py-24 relative scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Section Header + Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-sky-300">Technical Stack</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
              Core Engineering &amp; Design Capabilities
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Interactive 3D skill constellation paired with hands-on proficiency across frontend interfaces, backend logic, and database systems.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by domain"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-800/90 bg-[#080D1E] self-start"
          >
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={filter === option}
                onClick={() => setFilter(option)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filter === option
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive 3D Skills Constellation + Active Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7">
            <SkillsOrbit3D
              skills={SKILLS_DATA}
              activeSkillId={activeSkillId}
              onSelectSkill={setActiveSkillId}
            />
          </div>

          <div className="lg:col-span-5 flex items-stretch">
            <div className="glass-surface rounded-2xl p-6 sm:p-7 w-full flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{activeSkill.category}</span>
                  <span className="font-mono-tabular">{activeSkill.experienceYears}</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-slate-50">
                    {activeSkill.name}
                  </h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {activeSkill.summary}
                  </p>
                </div>

                {/* Proficiency Bar */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Proficiency Level</span>
                    <span className="font-mono-tabular font-semibold text-sky-300">
                      {activeSkill.proficiency}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${activeSkill.proficiency}%`,
                        background: `linear-gradient(90deg, ${activeSkill.accentHex}, #8B5CF6)`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-2">
                <p className="text-xs font-medium text-slate-400">Key Focus Areas</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-200">
                  {activeSkill.highlights.map((h, i) => (
                    <span key={h} className="inline-flex items-center gap-2">
                      <span>{h}</span>
                      {i < activeSkill.highlights.length - 1 && (
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 3D Skill Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {filteredSkills.map((skill) => {
            const isSelected = skill.id === activeSkillId;
            return (
              <TiltCard3D key={skill.id} maxTilt={8}>
                <button
                  type="button"
                  onClick={() => setActiveSkillId(skill.id)}
                  className={`w-full h-full text-left rounded-2xl p-4 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#0C142B] border-sky-400/60 shadow-lg shadow-sky-500/10'
                      : 'glass-surface glass-surface-hover'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{skill.category}</span>
                      <span className="font-mono-tabular text-slate-300">
                        {skill.proficiency}%
                      </span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-slate-50">
                      {skill.name}
                    </h4>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${skill.proficiency}%`,
                          backgroundColor: skill.accentHex,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {skill.summary}
                    </p>
                  </div>
                </button>
              </TiltCard3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
