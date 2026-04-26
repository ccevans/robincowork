/**
 * Step Registry — atomic building blocks for marketing pipelines.
 *
 * Each step defines an agent persona, skills, category, and default config.
 * Steps are composed into pipelines in any order.
 */

export const CATEGORIES = {
  research: { label: 'Research', icon: '?' },
  create: { label: 'Create', icon: '+' },
  review: { label: 'Review', icon: '~' },
  distribute: { label: 'Distribute', icon: '>' },
  utility: { label: 'Utility', icon: '#' },
};

export const STEPS = {
  // ── Research steps ──────────────────────────────────────────────────────────

  research: {
    name: 'Research',
    description: 'Web research, competitor analysis, keyword research',
    agent: 'robin-researcher',
    skills: ['research-methodology'],
    category: 'research',
    default_config: { max_turns: 40, timeout_secs: 1800, max_budget_usd: 5.0 },
  },

  scrape: {
    name: 'Scrape',
    description: 'Scrape data from web sources — leads, directories, listings',
    agent: 'robin-scraper',
    skills: ['web-scraping'],
    category: 'research',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  enrich: {
    name: 'Enrich',
    description: 'Enrich scraped data with additional web lookups and validation',
    agent: 'robin-enricher',
    skills: ['data-enrichment'],
    category: 'research',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  audit: {
    name: 'Audit',
    description: 'Audit existing content for staleness, broken links, accuracy',
    agent: 'robin-auditor',
    skills: ['content-audit'],
    category: 'research',
    default_config: { max_turns: 40, timeout_secs: 1800, max_budget_usd: 5.0 },
  },

  // ── Creation steps ──────────────────────────────────────────────────────────

  write: {
    name: 'Write',
    description: 'Write content — blog posts, guides, emails, ad copy',
    agent: 'robin-writer',
    skills: ['content-writing'],
    category: 'create',
    default_config: { max_turns: 80, timeout_secs: 3600, max_budget_usd: 10.0 },
  },

  design: {
    name: 'Design',
    description: 'Create visual assets — infographics, OG images, thumbnails',
    agent: 'robin-designer',
    skills: ['visual-design'],
    category: 'create',
    default_config: { max_turns: 40, timeout_secs: 1800, max_budget_usd: 5.0 },
  },

  build: {
    name: 'Build',
    description: 'Build structured pages — directory pages, resource pages',
    agent: 'robin-builder',
    skills: ['page-building'],
    category: 'create',
    default_config: { max_turns: 100, timeout_secs: 3600, max_budget_usd: 12.0 },
  },

  draft: {
    name: 'Draft',
    description: 'Draft personalized messages — emails, DMs, pitches',
    agent: 'robin-drafter',
    skills: ['personalization'],
    category: 'create',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  rewrite: {
    name: 'Rewrite',
    description: 'Rewrite or refresh existing content with updated information',
    agent: 'robin-rewriter',
    skills: ['content-refresh'],
    category: 'create',
    default_config: { max_turns: 60, timeout_secs: 2400, max_budget_usd: 8.0 },
  },

  // ── Review steps ────────────────────────────────────────────────────────────

  review: {
    name: 'Review',
    description: 'Editorial review — accuracy, tone, brand voice, readability',
    agent: 'robin-editor',
    skills: ['editorial-review'],
    category: 'review',
    default_config: { max_turns: 40, timeout_secs: 1800, max_budget_usd: 5.0 },
  },

  'seo-review': {
    name: 'SEO Review',
    description: 'SEO audit — meta tags, keywords, internal links, schema markup',
    agent: 'robin-seo',
    skills: ['seo-audit'],
    category: 'review',
    default_config: { max_turns: 40, timeout_secs: 1800, max_budget_usd: 5.0 },
  },

  qe: {
    name: 'Quality Engineering',
    description: 'Data quality validation — area codes, uniqueness, broken links',
    agent: 'robin-qe',
    skills: ['quality-engineering'],
    category: 'review',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  compliance: {
    name: 'Compliance',
    description: 'Legal, platform, and brand compliance check',
    agent: 'robin-compliance',
    skills: ['compliance-check'],
    category: 'review',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  // ── Distribution steps ──────────────────────────────────────────────────────

  publish: {
    name: 'Publish',
    description: 'Deploy to blog or site via git PR or API',
    agent: 'robin-publisher',
    skills: ['publishing'],
    category: 'distribute',
    default_config: { max_turns: 20, timeout_secs: 900, max_budget_usd: 2.0 },
  },

  send: {
    name: 'Send',
    description: 'Send emails or messages via API',
    agent: 'robin-sender',
    skills: ['email-sending'],
    category: 'distribute',
    default_config: { max_turns: 20, timeout_secs: 900, max_budget_usd: 2.0 },
  },

  schedule: {
    name: 'Schedule',
    description: 'Schedule social media posts across platforms',
    agent: 'robin-scheduler',
    skills: ['social-scheduling'],
    category: 'distribute',
    default_config: { max_turns: 20, timeout_secs: 900, max_budget_usd: 2.0 },
  },

  measure: {
    name: 'Measure',
    description: 'Pull analytics, compare to goals, generate learnings',
    agent: 'robin-analyst',
    skills: ['analytics'],
    category: 'distribute',
    default_config: { max_turns: 30, timeout_secs: 1200, max_budget_usd: 3.0 },
  },

  // ── Utility steps ──────────────────────────────────────────────────────────

  shell: {
    name: 'Shell',
    description: 'Run a shell command or script — no AI agent involved',
    agent: null,
    skills: [],
    category: 'utility',
    default_config: { timeout_secs: 300 },
  },
};

/**
 * Get a step definition by slug.
 * @param {string} slug
 * @returns {object|null}
 */
export function getStep(slug) {
  return STEPS[slug] || null;
}

/**
 * Validate that all step slugs exist in the registry.
 * @param {string[]} slugs
 * @returns {{ valid: boolean, missing: string[] }}
 */
export function validateSteps(slugs) {
  const missing = slugs.filter(s => !STEPS[s]);
  return { valid: missing.length === 0, missing };
}

/**
 * List all steps, optionally filtered by category.
 * @param {string} [category]
 * @returns {Array<{ slug: string, ...step }>}
 */
export function listSteps(category) {
  return Object.entries(STEPS)
    .filter(([, step]) => !category || step.category === category)
    .map(([slug, step]) => ({ slug, ...step }));
}

/**
 * All valid step slugs.
 */
export const STEP_SLUGS = Object.keys(STEPS);
