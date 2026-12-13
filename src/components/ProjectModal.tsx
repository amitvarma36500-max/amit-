import { ExternalLink, Github, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80"
      onClick={onClose}
    >
      <div
        className="glass-surface relative w-full max-w-2xl rounded-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] max-h-[320px] w-full bg-[#070B1A] overflow-hidden">
          {!imgError ? (
            <img
              src={project.image}
              alt={`${project.title} preview`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-[#0a1026] to-indigo-950/60 p-8 text-center">
              <p className="font-display text-xl font-semibold text-slate-200">{project.title}</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B19] via-transparent to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-slate-950/85 border border-slate-700/70 text-slate-200 hover:text-sky-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
              <span className="text-sky-300 font-medium">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.role}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{project.year}</span>
            </div>
            <h3 id="project-modal-title" className="font-display text-2xl font-bold text-slate-50">
              {project.title}
            </h3>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {project.description}
          </p>

          <div className="rounded-xl border border-slate-800/80 bg-[#060A18] p-4 space-y-2">
            <p className="text-xs font-medium text-slate-400">Architecture &amp; Engineering</p>
            <p className="text-sm text-slate-300 leading-relaxed">{project.architectureNote}</p>
            <p className="text-xs font-mono-tabular text-sky-300 pt-1">{project.metrics}</p>
          </div>

          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-slate-300 font-medium">Stack:</span>
            {project.technologies.map((tech, idx) => (
              <span key={tech} className="inline-flex items-center gap-2">
                <span>{tech}</span>
                {idx < project.technologies.length - 1 && <span aria-hidden="true">·</span>}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              Live Demo
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 hover:border-sky-400/50 bg-slate-900/70 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Github className="w-4 h-4" />
              Source Code
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
