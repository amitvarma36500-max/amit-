export interface SkillItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend & Data' | 'Design & Systems';
  proficiency: number;
  experienceYears: string;
  summary: string;
  accentHex: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Web Application' | 'Software System' | '3D Experience';
  year: string;
  role: string;
  description: string;
  architectureNote: string;
  technologies: string[];
  image: string;
  liveDemoUrl: string;
  githubUrl: string;
  metrics: string;
}

export interface TimelineEntry {
  id: string;
  period: string;
  type: 'Experience' | 'Education' | 'Certification';
  title: string;
  organization: string;
  location: string;
  description: string;
  outcomes: string[];
}

export const DEVELOPER_PROFILE = {
  name: 'Amit Verma',
  title: 'Web & Software Developer',
  tagline: 'Building Modern Digital Experiences with Code & Creativity.',
  roles: ['Web Developer', 'Software Developer', 'Programmer'],
  heroIntro:
    'I design and engineer responsive web applications, interactive 3D interfaces, and reliable software systems with clean architecture and thoughtful user experience.',
  location: 'India',
  availability: 'Available for Full-Time Roles & Freelance Collaborations',
  portraitImage: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_2.23.17_PM_63d26cb0.jpeg',
  socials: {
    linkedin: 'https://www.linkedin.com/in/amit-varma-b90612241/',
    instagram: 'https://www.instagram.com/programmer_web_devloper/',
    github: 'https://github.com/',
  },
  about: {
    headline: 'Turning complex technical problems into intuitive, dependable software.',
    paragraphs: [
      'My journey into software development began with curiosity about how websites and desktop applications work behind the screen. Writing my first HTML pages and Java console programs quickly grew into a deep commitment to crafting clean, scalable software.',
      'Today, I work across the full web and software stack—combining modern frontend frameworks like React.js and interactive Three.js graphics with structured backend engineering in Python, Java, and MySQL.',
      'I approach every project with a problem-solving mindset: break down requirements clearly, design user interfaces that feel effortless, write maintainable code, and optimize performance for real-world users.',
    ],
    metrics: [
      { value: '15+', label: 'Web & Software Projects' },
      { value: '10', label: 'Core Engineering Skills' },
      { value: '3+', label: 'Years Coding & Building' },
    ],
  },
};

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Frontend',
    proficiency: 96,
    experienceYears: '3+ yrs',
    summary: 'Semantic markup, accessible document structure, and SEO-ready web foundations.',
    accentHex: '#38BDF8',
    highlights: ['Semantic Landmarks', 'WCAG Accessibility', 'Structured Metadata'],
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Frontend',
    proficiency: 94,
    experienceYears: '3+ yrs',
    summary: 'Modern Grid and Flexbox layouts, GPU-accelerated transitions, and visual polish.',
    accentHex: '#60A5FA',
    highlights: ['CSS Grid & Flexbox', 'Custom Properties', 'Motion Keyframes'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    proficiency: 92,
    experienceYears: '3+ yrs',
    summary: 'Asynchronous ES2023+ patterns, DOM orchestration, and clean modular logic.',
    accentHex: '#818CF8',
    highlights: ['Async / Fetch APIs', 'Event Architecture', 'DOM Performance'],
  },
  {
    id: 'reactjs',
    name: 'React.js',
    category: 'Frontend',
    proficiency: 91,
    experienceYears: '2+ yrs',
    summary: 'Component-driven UI engineering, custom hooks, state architecture, and Three.js views.',
    accentHex: '#38BDF8',
    highlights: ['Custom Hooks', 'Interactive 3D UI', 'Component Systems'],
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Backend & Data',
    proficiency: 88,
    experienceYears: '2+ yrs',
    summary: 'Automation scripts, REST backend services, data processing, and algorithmic problem solving.',
    accentHex: '#A78BFA',
    highlights: ['REST APIs', 'Automation Tooling', 'Data Structures'],
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Backend & Data',
    proficiency: 87,
    experienceYears: '2+ yrs',
    summary: 'Object-oriented software architecture, multi-layered services, and core data structures.',
    accentHex: '#7DD3FC',
    highlights: ['OOP Architecture', 'Collections & Threads', 'Service Layers'],
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'Backend & Data',
    proficiency: 86,
    experienceYears: '2+ yrs',
    summary: 'Normalized relational schemas, indexed queries, joins, and transactional integrity.',
    accentHex: '#6366F1',
    highlights: ['Schema Design', 'Query Indexing', 'Stored Procedures'],
  },
  {
    id: 'uiux',
    name: 'UI/UX Design',
    category: 'Design & Systems',
    proficiency: 89,
    experienceYears: '2+ yrs',
    summary: 'Human-centered wireframes, visual hierarchy, design tokens, and frictionless flows.',
    accentHex: '#C084FC',
    highlights: ['Design Systems', 'Visual Hierarchy', 'Interactive Prototypes'],
  },
  {
    id: 'responsive',
    name: 'Responsive Web Design',
    category: 'Design & Systems',
    proficiency: 95,
    experienceYears: '3+ yrs',
    summary: 'Fluid breakpoints, mobile-first ergonomics, and crisp typography across every screen.',
    accentHex: '#38BDF8',
    highlights: ['Fluid Grids', 'Touch Ergonomics', 'Cross-Device QA'],
  },
  {
    id: 'software-dev',
    name: 'Software Development',
    category: 'Design & Systems',
    proficiency: 90,
    experienceYears: '3+ yrs',
    summary: 'End-to-end SDLC, version control, debugging, testing, and maintainable architecture.',
    accentHex: '#8B5CF6',
    highlights: ['System Design', 'Clean Code', 'Git Workflows'],
  },
];

// Easily replace these sample projects with your own live URLs & repositories.
export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'cloud-nexus',
    title: 'CloudNexus Deploy Console',
    category: 'Web Application',
    year: '2026',
    role: 'Full-Stack Developer',
    description:
      'A real-time deployment monitoring and distributed node topology dashboard built for engineering teams to inspect service health and release pipelines.',
    architectureNote:
      'Built with modular React panels, responsive CSS Grid telemetry layouts, and REST API polling backed by structured Python services.',
    technologies: ['React.js', 'JavaScript', 'CSS3', 'Python', 'MySQL'],
    image: '/src/assets/images/project_cloud_nexus_1797151467392.jpg',
    liveDemoUrl: 'https://github.com/',
    githubUrl: 'https://github.com/',
    metrics: '99.9% UI uptime · < 120ms view transitions',
  },
  {
    id: 'syntax-forge',
    title: 'SyntaxForge Code Intelligence',
    category: 'Software System',
    year: '2026',
    role: 'Software Developer',
    description:
      'An interactive developer workspace for visualizing abstract syntax trees, static diagnostics, and execution complexity across Java and Python modules.',
    architectureNote:
      'Separates lexical parsing services in Java/Python from a low-latency canvas graph explorer on the frontend.',
    technologies: ['Java', 'Python', 'React.js', 'HTML5', 'CSS3'],
    image: '/src/assets/images/project_syntax_forge_1797151466922.jpg',
    liveDemoUrl: 'https://github.com/',
    githubUrl: 'https://github.com/',
    metrics: '10k+ AST nodes rendered smoothly',
  },
  {
    id: 'spatial-commerce',
    title: 'Aurora 3D Product Studio',
    category: '3D Experience',
    year: '2025',
    role: 'Frontend & 3D Developer',
    description:
      'An interactive WebGL product configurator enabling shoppers to rotate studio-lit hardware in 3D, switch anodized finishes, and inspect acoustic specs.',
    architectureNote:
      'Uses physically based Three.js materials, procedural studio environment reflections, and responsive UI sliders.',
    technologies: ['React.js', 'Three.js', 'JavaScript', 'UI/UX Design', 'Responsive Web Design'],
    image: '/src/assets/images/project_spatial_commerce_1797151468260.jpg',
    liveDemoUrl: 'https://github.com/',
    githubUrl: 'https://github.com/',
    metrics: '60 FPS WebGL viewport · Zero external texture 404s',
  },
  {
    id: 'finpulse-ledger',
    title: 'FinPulse Portfolio Telemetry',
    category: 'Web Application',
    year: '2025',
    role: 'Web & Backend Developer',
    description:
      'A sleek financial analytics platform presenting portfolio allocations, asset class trends, and tabular performance metrics with crisp dark-mode contrast.',
    architectureNote:
      'Structured MySQL ledger tables paired with normalized REST endpoints and tabular-numeral React charts.',
    technologies: ['React.js', 'MySQL', 'Python', 'JavaScript', 'UI/UX Design'],
    image: '/src/assets/images/project_finpulse_ledger_1797151468506.jpg',
    liveDemoUrl: 'https://github.com/',
    githubUrl: 'https://github.com/',
    metrics: 'Sub-50ms indexed ledger queries',
  },
  {
    id: 'sql-architect',
    title: 'SchemaCraft SQL Studio',
    category: 'Software System',
    year: '2025',
    role: 'Software Engineer',
    description:
      'A visual MySQL entity-relationship designer and query execution profiler helping developers model normalized schemas and inspect index usage.',
    architectureNote:
      'Combines an interactive SVG/HTML5 entity canvas with MySQL EXPLAIN plan parsing and schema SQL export.',
    technologies: ['MySQL', 'Java', 'HTML5', 'CSS3', 'JavaScript'],
    image: '/src/assets/images/project_sql_architect_1797151467379.jpg',
    liveDemoUrl: 'https://github.com/',
    githubUrl: 'https://github.com/',
    metrics: 'Instant DDL export · Interactive FK routing',
  },
];

export const TIMELINE_DATA: TimelineEntry[] = [
  {
    id: 'exp-fullstack',
    period: '2025 — Present',
    type: 'Experience',
    title: 'Web & Software Developer',
    organization: 'Independent & Freelance Studio',
    location: 'Remote / India',
    description:
      'Designing and shipping full-stack web applications, custom business portals, and interactive 3D product showcases for growing digital brands.',
    outcomes: [
      'Engineered responsive React.js and Tailwind interfaces with clean accessibility and fast initial load times.',
      'Built backend APIs and relational MySQL databases with Python and Java for reliable data management.',
    ],
  },
  {
    id: 'exp-frontend',
    period: '2024 — 2025',
    type: 'Experience',
    title: 'Frontend & UI/UX Developer Intern',
    organization: 'Digital Product Engineering Team',
    location: 'Hybrid',
    description:
      'Collaborated on modular component libraries, responsive landing experiences, and dashboard UI optimizations across desktop and mobile viewports.',
    outcomes: [
      'Translated Figma design systems into reusable HTML5, CSS3, and JavaScript/React components.',
      'Improved mobile layout consistency and cut redundant CSS overhead across core pages.',
    ],
  },
  {
    id: 'cert-fullstack',
    period: '2024',
    type: 'Certification',
    title: 'Full-Stack Web & Database Engineering',
    organization: 'Software Engineering Specialization',
    location: 'Verified Credential',
    description:
      'Completed intensive hands-on training covering modern React.js patterns, RESTful backend architecture, Python scripting, Java OOP, and MySQL tuning.',
    outcomes: [
      'Built capstone full-stack applications with normalized MySQL schemas and automated validation.',
    ],
  },
  {
    id: 'edu-cs',
    period: '2021 — 2024',
    type: 'Education',
    title: 'Bachelor of Computer Applications / Software Engineering',
    organization: 'Computer Science & Technology',
    location: 'India',
    description:
      'Focused on software engineering fundamentals, object-oriented programming in Java and Python, relational database management systems, and web technologies.',
    outcomes: [
      'Developed academic software projects in Java, Python, and MySQL while mentoring peers in web development.',
    ],
  },
];
