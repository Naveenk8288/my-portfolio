export interface Project {
  name: string;
  description: string;
  tag: string;
  /** Optional fields to fill in later — automatically rendered when provided */
  details?: string;
  tools?: string[];
  screenshot?: string;
  liveUrl?: string;
  githubUrl?: string;
}

/**
 * PROJECTS DATA
 * --------------------------------------------------------------------------
 * Edit this array to update the Work dropdown, the scrolling project strip,
 * and the Work section automatically.
 */
export const PROJECTS: Project[] = [
  {
    name: 'LifeLink',
    description: 'A blood donation website',
    tag: 'Website',
    details: '',
    tools: [],
    screenshot: './assets/work-lifelink.jpg',
    liveUrl: 'https://naveenk8288.github.io/bloodline/',
    githubUrl: '',
  },
  {
    name: 'DS Demo',
    description: 'A demo built as a mini project',
    tag: 'Mini project',
    details: '',
    tools: [],
    screenshot: './assets/work-ds-demo.jpg',
    liveUrl: 'https://naveenk8288.github.io/ds-demo/',
    githubUrl: '',
  },
  {
    name: 'Weather Monitoring System',
    description: 'A system that monitors the weather',
    tag: 'System',
    details: '',
    tools: [],
    screenshot: '',
    liveUrl: 'https://naveenk8288.github.io/weather-monitoring/',
    githubUrl: '',
  },
  {
    name: 'JCB Tracking Point',
    description: 'A tracking website for JCB',
    tag: 'Website',
    details: '',
    tools: [],
    screenshot: './assets/work-jcb-tracking.jpg',
    liveUrl: 'https://naveenk8288.github.io/track-point/',
    githubUrl: '',
  },
  {
    name: 'Sentrine',
    description: 'A place to collect customer feedback',
    tag: 'Feedback',
    details: '',
    tools: [],
    screenshot: './assets/work-sentrine.jpg',
    liveUrl: 'https://naveenk8288.github.io/sentrine/',
    githubUrl: '',
  },
  {
    name: 'Garden City Game',
    description: 'A game project',
    tag: 'Game',
    details: '',
    tools: [],
    screenshot: './assets/work-garden-city.jpg',
    liveUrl: 'https://naveenk8288.github.io/garden-city/',
    githubUrl: '',
  },
  {
    name: 'CodeSprint',
    description: 'A website project',
    tag: 'Website',
    details: '',
    tools: [],
    screenshot: './assets/work-codesprint.jpg',
    liveUrl: 'https://naveenk8288.github.io/codesprint/',
    githubUrl: '',
  },
];

export function toProjectSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
