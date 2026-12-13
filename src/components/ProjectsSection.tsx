import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROJECTS_DATA, type ProjectItem } from '../data/portfolioData';
import { ProjectModal } from './ProjectModal';
import { TiltCard3D } from './TiltCard3D';

type ProjectFilter = 'All' | ProjectItem['category'];

const PROJECT_FILTERS: ProjectFilter[] = [
  'All',
  'Web Application',
  'Software System',
  '3D Experience',
];

function ProjectCardImage({ project }: { project: ProjectItem }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0a1026] to-violet-950/60 p-6 text-center">
        <span className="font-display text-lg font-semibold text-slate-200">{project.title}</span>
        <span className="text-xs text-slate-400 mt-1">{project.category}</span>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={`${project.title} preview`}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = useMemo(() => {
    if (filter === 'All') return PROJECTS_DATA;
    return PROJECTS_DATA.filter((p) => p.category === filter);
  }, [filter]);

  return (
    <section id="projects" className="py-20 sm:py-24 relative scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-sky-300">Selected Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
              Interactive 3D Project Gallery
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Representative web applications, software engineering tools, and 3D interfaces designed with clean architecture and responsive craft.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by type"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-800/90 bg-[#080D1E] self-start"
          >
            {PROJECT_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                onClick={() => setFilter(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filter === item
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive 3D Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project) => (
            <TiltCard3D key={project.id} className="h-full" maxTilt={6}>
              <article className="group glass-surface glass-surface-hover rounded-2xl overflow-hidden h-full flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#070B1A] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  aria-label={`Inspect ${project.title} details`}
                >
                  <ProjectCardImage project={project} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B19]/85 via-transparent to-transparent" />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#040712]/85 border border-slate-700/70 px-2.5 py-1 text-xs font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
                    Inspect
                    <ArrowUpRight className="w-3.5 h-3.5 text-sky-300" />
                  </span>
                </button>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="text-sky-300 font-medium">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{project.year}</span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-slate-50">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-left hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-slate-800/80">
                    {/* Unboxed clean metadata stack */}
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {project.technologies.join(' · ')}
                    </p>

                    <div className="flex items-center gap-3">
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Live Demo
                      </a>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700/80 bg-slate-900/60 hover:border-violet-400/60 hover:text-sky-300 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Github className="w-3.5 h-3.5" />
                        GitHub
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            </TiltCard3D>
          ))}
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
