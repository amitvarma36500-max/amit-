import { Instagram, Linkedin } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800/80 py-10 bg-[#03050E]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-slate-400">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="font-display font-semibold text-slate-200">
            {DEVELOPER_PROFILE.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>Web &amp; Software Developer</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">&copy; {currentYear}</span>
        </div>

        <div className="flex items-center gap-6">
          <a href="#about" className="hover:text-sky-300 transition-colors">
            About
          </a>
          <a href="#projects" className="hover:text-sky-300 transition-colors">
            Projects
          </a>
          <a href="#contact" className="hover:text-sky-300 transition-colors">
            Contact
          </a>
          <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
            <a
              href={DEVELOPER_PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Amit Verma on LinkedIn"
              className="p-2 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-900 transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={DEVELOPER_PROFILE.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Amit Verma on Instagram"
              className="p-2 rounded-lg text-slate-400 hover:text-violet-300 hover:bg-slate-900 transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
