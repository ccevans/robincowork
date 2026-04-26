import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { ROBIN_DIR, CONFIG_FILE, DEFAULTS } from '../lib/config.js';

export async function init(opts = {}) {
  const root = process.cwd();

  if (existsSync(join(root, CONFIG_FILE))) {
    console.log('Robin Cowork is already initialized in this directory.');
    return;
  }

  console.log('\n  Robin Cowork — your AI marketing team\n');

  // Create directory structure
  const dirs = [
    ROBIN_DIR,
    `${ROBIN_DIR}/campaigns`,
    `${ROBIN_DIR}/jobs`,
    `${ROBIN_DIR}/jobs/prompts`,
    `${ROBIN_DIR}/automations`,
    `${ROBIN_DIR}/outreach`,
    `${ROBIN_DIR}/agents`,
    `${ROBIN_DIR}/skills`,
    `${ROBIN_DIR}/templates`,
    `${ROBIN_DIR}/state`,
    `${ROBIN_DIR}/logs`,
    '.claude/skills',
    '.claude/commands',
  ];

  for (const dir of dirs) {
    mkdirSync(join(root, dir), { recursive: true });
  }

  // Write .robinrc.yml
  const config = {
    project: root.split('/').pop(),
    robin_dir: ROBIN_DIR,
    brands: ['# Add your brands here (e.g., robinflow, robinoffer)'],
    channels: ['blog', 'email', 'social', 'directory'],
    slack: {
      enabled: false,
      bot_token: '# xoxb-your-token',
      channels: {
        content: '# C0123456789',
        leads: '# C0123456789',
        engineering: '# C0123456789',
      },
    },
    scheduling: {
      engine: 'launchd',
      node_path: '/usr/local/opt/node@22/bin/node',
      off_hours: { start: 17, end: 9 },
    },
    agents: {
      model: 'opus',
      effort: 'high',
      max_budget_usd: 10.0,
      max_turns: 100,
      timeout_secs: 3600,
    },
    api: {
      base_url: '# https://your-api.example.com',
      email: '# pipeline@example.com',
      password: '# your-api-key',
    },
  };

  writeFileSync(join(root, CONFIG_FILE), yaml.dump(config, { lineWidth: 120 }));

  // Write CLAUDE.md for the workspace
  writeFileSync(join(root, '.claude', 'CLAUDE.md'), `# Robin Cowork

This project uses Robin Cowork for AI marketing automation.

## Directory Structure
- \`.robin/campaigns/\` — Campaign definitions (YAML)
- \`.robin/jobs/\` — Scheduled job configs and prompts
- \`.robin/automations/\` — Multi-step automation pipelines
- \`.robin/outreach/\` — Outreach sequence definitions
- \`.robin/agents/\` — Agent role definitions
- \`.robin/skills/\` — Reusable skill files for agents
- \`.robin/templates/\` — Message and content templates
- \`.robin/state/\` — Runtime state (gitignored)
- \`.robin/logs/\` — Run logs (gitignored)

## Commands
- \`robin campaign create "Name"\` — Create a campaign
- \`robin job create name\` — Create a scheduled job
- \`robin automation create name\` — Create a multi-step automation
- \`robin outreach create name\` — Create an outreach sequence
- \`robin run job <name>\` — Run a job manually
- \`robin status\` — Health check all jobs
- \`robin report --days 7\` — Usage report
- \`robin dashboard\` — Workspace overview
`);

  // Write .gitignore additions
  const gitignorePath = join(root, '.gitignore');
  const gitignoreAdditions = `
# Robin Cowork
.robin/state/
.robin/logs/
.robin/.env
`;
  if (existsSync(gitignorePath)) {
    const existing = (await import('fs')).readFileSync(gitignorePath, 'utf8');
    if (!existing.includes('Robin Cowork')) {
      writeFileSync(gitignorePath, existing + gitignoreAdditions);
    }
  } else {
    writeFileSync(gitignorePath, gitignoreAdditions.trim() + '\n');
  }

  // Write starter agent definitions
  const agents = {
    'content-writer': {
      name: 'Content Writer',
      role: 'Writes blog posts, guides, and marketing copy',
      skills: ['blog-writer', 'seo-optimizer'],
      effort: 'high',
      max_turns: 80,
    },
    'lead-researcher': {
      name: 'Lead Researcher',
      role: 'Scrapes and enriches lead data from web sources',
      skills: ['web-scraper', 'data-enrichment'],
      effort: 'medium',
      max_turns: 30,
    },
    'seo-reviewer': {
      name: 'SEO Reviewer',
      role: 'Reviews content for SEO quality, meta tags, internal linking',
      skills: ['seo-audit'],
      effort: 'high',
      max_turns: 40,
    },
    'outreach-drafter': {
      name: 'Outreach Drafter',
      role: 'Personalizes outreach messages for prospects',
      skills: ['personalization', 'email-templates'],
      effort: 'medium',
      max_turns: 20,
    },
    'content-reviewer': {
      name: 'Content Reviewer',
      role: 'Reviews content for accuracy, tone, and brand consistency',
      skills: ['editorial-review', 'brand-guidelines'],
      effort: 'high',
      max_turns: 40,
    },
  };

  for (const [slug, agent] of Object.entries(agents)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'agents', `${slug}.yml`),
      yaml.dump(agent, { lineWidth: 120 })
    );
  }

  // Write starter job templates
  const jobTemplates = {
    'content-pipeline': {
      name: 'Content Pipeline',
      description: 'Research topics, write articles, review, and publish',
      schedule: 'daily 2am',
      config: { max_turns: 200, max_budget_usd: 35, timeout_secs: 7200 },
    },
    'lead-scraper': {
      name: 'Lead Scraper',
      description: 'Scrape and enrich leads from target sources',
      schedule: 'daily 3am',
      config: { max_turns: 15, max_budget_usd: 1, timeout_secs: 900 },
    },
    'directory-builder': {
      name: 'Directory Builder',
      description: 'Research and build local directory pages',
      schedule: 'daily 2:30am',
      config: { max_turns: 500, max_budget_usd: 55, timeout_secs: 10800 },
    },
    'content-reviewer': {
      name: 'Content Reviewer',
      description: 'Review recently published content for quality',
      schedule: 'daily 8:30am',
      config: { max_turns: 40, max_budget_usd: 8, timeout_secs: 3600 },
    },
  };

  for (const [slug, template] of Object.entries(jobTemplates)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'templates', `job-${slug}.yml`),
      yaml.dump(template, { lineWidth: 120 })
    );
  }

  console.log('  Scaffolded:');
  console.log(`    ${CONFIG_FILE}           — configuration`);
  console.log(`    ${ROBIN_DIR}/campaigns/    — campaign definitions`);
  console.log(`    ${ROBIN_DIR}/jobs/         — scheduled jobs`);
  console.log(`    ${ROBIN_DIR}/automations/  — multi-step pipelines`);
  console.log(`    ${ROBIN_DIR}/outreach/     — outreach sequences`);
  console.log(`    ${ROBIN_DIR}/agents/       — 5 agent definitions`);
  console.log(`    ${ROBIN_DIR}/templates/    — 4 job templates`);
  console.log(`    .claude/CLAUDE.md     — workspace instructions`);
  console.log();
  console.log('  Next steps:');
  console.log('    1. Edit .robinrc.yml with your brands and API keys');
  console.log('    2. robin campaign create "My First Campaign"');
  console.log('    3. robin job create my-pipeline --template content-pipeline');
  console.log('    4. robin job schedule my-pipeline');
  console.log();
}
