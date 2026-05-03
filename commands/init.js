import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';
import { ROBIN_DIR, CONFIG_FILE } from '../lib/config.js';
import { STEPS, CATEGORIES } from '../lib/steps.js';
import { STARTER_PIPELINES } from '../lib/pipelines.js';
import { STARTER_CHANNELS } from '../lib/channels.js';
import { loadStack, listAvailableStacks, STACKS_DIR } from '../lib/stacks.js';
import { renderDir, buildTemplateData, TEMPLATES_DIR } from '../lib/template.js';

export async function init(opts = {}) {
  const root = process.cwd();

  if (existsSync(join(root, CONFIG_FILE))) {
    console.log('Robin Cowork is already initialized in this directory.');
    return;
  }

  const stackName = opts.stack || 'generic';
  const stack = loadStack(stackName);
  if (!stack) {
    console.error(`  Unknown stack: "${stackName}". Available: ${listAvailableStacks().join(', ')}`);
    return;
  }

  console.log('\n  Robin Cowork — composable AI marketing pipelines\n');
  if (stackName !== 'generic') {
    console.log(`  Stack: ${stack.name} — ${stack.description}\n`);
  }

  // ── Directory structure ────────────────────────────────────────────────
  const dirs = [
    ROBIN_DIR,
    `${ROBIN_DIR}/pipelines`,
    `${ROBIN_DIR}/briefs`,
    `${ROBIN_DIR}/channels`,
    `${ROBIN_DIR}/audiences`,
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

  // ── .robinrc.yml ────────────────────────────────────────────────────────
  const config = {
    project: root.split('/').pop(),
    stack: stackName,
    robin_dir: ROBIN_DIR,
    brands: stack.brands.length ? stack.brands : ['# Add your brands here (e.g., robinflow, robinoffer)'],
    channels: stack.channels.length ? stack.channels : ['blog', 'email', 'social', 'directory'],
    slack: {
      enabled: false,
      bot_token: '# xoxb-your-token',
      channels: {
        content: '# C0123456789',
        leads: '# C0123456789',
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
      ...(stack.config_overrides?.agents || {}),
    },
    api: {
      base_url: '# https://your-api.example.com',
      email: '# pipeline@example.com',
      password: '# your-api-key',
    },
  };

  writeFileSync(join(root, CONFIG_FILE), yaml.dump(config, { lineWidth: 120 }));

  // ── 5 Starter pipelines ────────────────────────────────────────────────
  for (const [slug, pipeline] of Object.entries(STARTER_PIPELINES)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'pipelines', `${slug}.yml`),
      yaml.dump(pipeline, { lineWidth: 120 })
    );
  }

  // ── Starter channels ──────────────────────────────────────────────────
  for (const [slug, channel] of Object.entries(STARTER_CHANNELS)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'channels', `${slug}.yml`),
      yaml.dump(channel, { lineWidth: 120 })
    );
  }

  // ── Agent definitions (render .md.ejs templates or fall back to YAML stubs) ─
  const templateData = buildTemplateData(config, root);
  const agentTemplatesDir = join(TEMPLATES_DIR, 'agents');
  const agentsDone = new Set();

  if (existsSync(agentTemplatesDir)) {
    renderDir(agentTemplatesDir, join(root, ROBIN_DIR, 'agents'), templateData);
    // Count rendered agents
    const renderedAgents = readdirSync(agentTemplatesDir).filter(f => f.endsWith('.md.ejs'));
    for (const f of renderedAgents) {
      agentsDone.add(f.replace('.md.ejs', ''));
    }
  }

  // Fall back to YAML stubs for any agents not covered by templates
  for (const [slug, step] of Object.entries(STEPS)) {
    if (!step.agent || agentsDone.has(step.agent)) continue;
    agentsDone.add(step.agent);

    const agent = {
      name: step.agent.replace('robin-', '').replace(/(^|\-)(\w)/g, (_, d, c) => (d ? ' ' : '') + c.toUpperCase()),
      slug: step.agent,
      role: step.description,
      skills: step.skills,
      category: step.category,
      default_config: step.default_config,
    };

    writeFileSync(
      join(root, ROBIN_DIR, 'agents', `${step.agent}.yml`),
      yaml.dump(agent, { lineWidth: 120 })
    );
  }

  // ── Skill templates (render .ejs templates or fall back to stubs) ─────
  const skillTemplatesDir = join(TEMPLATES_DIR, 'skills');
  const skillsDone = new Set();

  if (existsSync(skillTemplatesDir)) {
    renderDir(skillTemplatesDir, join(root, ROBIN_DIR, 'skills'), templateData);
    const renderedSkills = readdirSync(skillTemplatesDir).filter(f => {
      try { return readdirSync(join(skillTemplatesDir, f)).length > 0; }
      catch { return false; }
    });
    for (const s of renderedSkills) {
      skillsDone.add(s);
    }
  }

  // Fall back to stubs for any skills not covered by templates
  for (const step of Object.values(STEPS)) {
    for (const skill of step.skills) {
      if (skillsDone.has(skill)) continue;
      skillsDone.add(skill);

      const skillDir = join(root, ROBIN_DIR, 'skills', skill);
      mkdirSync(skillDir, { recursive: true });

      writeFileSync(
        join(skillDir, 'SKILL.md'),
        `# ${skill}\n\nSkill knowledge for the ${step.name} step.\n\n## Guidelines\n\n- Add domain knowledge here\n- Reference materials, examples, and rules\n`
      );

      writeFileSync(
        join(skillDir, 'learnings.md'),
        `# ${skill} — Learnings\n\nCapture lessons learned from each run.\n`
      );
    }
  }

  // ── Stack overlay: replace skill stubs with domain-specific skills ────
  let stackSkillCount = 0;
  let stackPipelineCount = 0;
  if (stackName !== 'generic') {
    // Copy stack skill files over the generic stubs
    const stackDir = join(STACKS_DIR, stackName);
    const stackSkillsDir = join(stackDir, 'skills');
    if (existsSync(stackSkillsDir)) {
      const skillFolders = readdirSync(stackSkillsDir).filter(f => {
        try { return readdirSync(join(stackSkillsDir, f)).length > 0; }
        catch { return false; }
      });
      for (const skillFolder of skillFolders) {
        const srcDir = join(stackSkillsDir, skillFolder);
        const destDir = join(root, ROBIN_DIR, 'skills', skillFolder);
        mkdirSync(destDir, { recursive: true });
        const files = readdirSync(srcDir).filter(f => !f.startsWith('.'));
        for (const file of files) {
          writeFileSync(
            join(destDir, file),
            readFileSync(join(srcDir, file), 'utf8')
          );
        }
        stackSkillCount++;
      }
    }

    // Copy stack pipeline files
    const stackPipelinesDir = join(stackDir, 'pipelines');
    if (existsSync(stackPipelinesDir)) {
      const pipelineFiles = readdirSync(stackPipelinesDir).filter(f => f.endsWith('.yml'));
      for (const file of pipelineFiles) {
        writeFileSync(
          join(root, ROBIN_DIR, 'pipelines', file),
          readFileSync(join(stackPipelinesDir, file), 'utf8')
        );
        stackPipelineCount++;
      }
    }
  }

  // ── Pipeline presets (templates dir) ──────────────────────────────────
  const presets = {};
  for (const [slug, pipeline] of Object.entries(STARTER_PIPELINES)) {
    presets[`pipeline-${slug}`] = pipeline;
  }

  for (const [name, preset] of Object.entries(presets)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'templates', `${name}.yml`),
      yaml.dump({ ...preset, _template: true, _usage: `robin pipeline create my-pipeline --steps "${preset.steps.map(s => s.step).join(',')}"` }, { lineWidth: 120 })
    );
  }

  // ── Job templates ────────────────────────────────────────────────────
  const jobTemplates = {
    'job-content-pipeline': {
      name: 'Content Pipeline',
      description: 'Research topics, write articles, review, and publish',
      schedule: 'daily 2am',
      config: { max_turns: 200, max_budget_usd: 35, timeout_secs: 7200 },
    },
    'job-lead-scraper': {
      name: 'Lead Scraper',
      description: 'Scrape and enrich leads from target sources',
      schedule: 'daily 3am',
      config: { max_turns: 15, max_budget_usd: 1, timeout_secs: 900 },
    },
    'job-directory-builder': {
      name: 'Directory Builder',
      description: 'Research and build local directory pages',
      schedule: 'daily 2:30am',
      config: { max_turns: 500, max_budget_usd: 55, timeout_secs: 10800 },
    },
    'job-content-reviewer': {
      name: 'Content Reviewer',
      description: 'Review recently published content for quality',
      schedule: 'daily 8:30am',
      config: { max_turns: 40, max_budget_usd: 8, timeout_secs: 3600 },
    },
  };

  // Merge in stack-specific job templates
  if (stack.templates) {
    Object.assign(jobTemplates, stack.templates);
  }

  for (const [name, template] of Object.entries(jobTemplates)) {
    writeFileSync(
      join(root, ROBIN_DIR, 'templates', `${name}.yml`),
      yaml.dump(template, { lineWidth: 120 })
    );
  }

  // ── .claude/CLAUDE.md ──────────────────────────────────────────────────
  writeFileSync(join(root, '.claude', 'CLAUDE.md'), `# Robin Cowork

This project uses Robin Cowork for composable AI marketing pipelines.

## Core Concepts

- **Steps** — Atomic building blocks (research, write, review, publish, etc.)
- **Pipelines** — Ordered compositions of steps
- **Briefs** — Units of work that flow through pipelines
- **Channels** — How content gets published (git-pr, api-post, etc.)
- **Audiences** — Target audience definitions for outreach
- **Jobs** — Recurring scheduled work
- **Campaigns** — Groups of related briefs

## Directory Structure
- \`.robin/pipelines/\`   — Pipeline definitions (YAML)
- \`.robin/briefs/\`      — Brief directories (BRF-001--slug/)
- \`.robin/channels/\`    — Channel adapter configs
- \`.robin/audiences/\`   — Audience definitions
- \`.robin/campaigns/\`   — Campaign definitions
- \`.robin/jobs/\`        — Scheduled job configs and prompts
- \`.robin/agents/\`      — Agent role definitions
- \`.robin/skills/\`      — Skill knowledge files
- \`.robin/templates/\`   — Pipeline and job presets
- \`.robin/state/\`       — Runtime state (gitignored)
- \`.robin/logs/\`        — Run logs (gitignored)

## Commands
- \`robin pipeline create <name> --steps "a,b,c"\` — Create a pipeline
- \`robin brief create <title> --pipeline <p>\`     — Create a brief
- \`robin brief list --board\`                      — Kanban board view
- \`robin brief run <id>\`                          — Run current step
- \`robin brief advance <id>\`                      — Move to next step
- \`robin channel create <name> --adapter <type>\`  — Create a channel
- \`robin audience create <name>\`                  — Create an audience
- \`robin campaign create <name>\`                  — Create a campaign
- \`robin job create <name>\`                       — Create a scheduled job
- \`robin steps\`                                   — List all available steps
- \`robin status\`                                  — Health check
- \`robin dashboard\`                               — Full workspace overview
- \`robin report --days 7\`                         — Usage report
`);

  // ── .gitignore additions ──────────────────────────────────────────────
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

  // ── Summary ────────────────────────────────────────────────────────────
  const totalPipelines = Object.keys(STARTER_PIPELINES).length + stackPipelineCount;
  console.log('  Scaffolded:');
  console.log(`    ${CONFIG_FILE}              — configuration${stackName !== 'generic' ? ` (stack: ${stackName})` : ''}`);
  console.log(`    ${ROBIN_DIR}/pipelines/      — ${totalPipelines} pipelines${stackPipelineCount ? ` (${Object.keys(STARTER_PIPELINES).length} base + ${stackPipelineCount} ${stackName})` : ''}`);
  console.log(`    ${ROBIN_DIR}/channels/       — 4 channel adapters`);
  console.log(`    ${ROBIN_DIR}/agents/         — ${agentsDone.size} agent definitions`);
  console.log(`    ${ROBIN_DIR}/skills/         — ${skillsDone.size} skills${stackSkillCount ? ` (${stackSkillCount} upgraded by ${stackName} stack)` : ''}`);
  console.log(`    ${ROBIN_DIR}/templates/      — ${Object.keys(presets).length + Object.keys(jobTemplates).length} templates (${Object.keys(presets).length} pipeline + ${Object.keys(jobTemplates).length} job)`);
  console.log(`    ${ROBIN_DIR}/briefs/         — ready for briefs`);
  console.log(`    ${ROBIN_DIR}/campaigns/      — ready for campaigns`);
  console.log(`    ${ROBIN_DIR}/audiences/      — ready for audiences`);
  console.log(`    ${ROBIN_DIR}/jobs/           — ready for jobs`);
  console.log(`    .claude/CLAUDE.md       — workspace instructions`);
  console.log();
  console.log('  Next steps:');
  console.log('    1. Edit .robinrc.yml with your brands and API keys');
  console.log('    2. robin pipeline create my-pipeline --steps "research,write,review,publish"');
  console.log('    3. robin brief create "My First Task" --pipeline blog-content');
  console.log('    4. robin brief list --board');
  console.log('    5. robin steps  (see all available building blocks)');
  console.log();
}
