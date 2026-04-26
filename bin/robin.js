#!/usr/bin/env node

import { Command } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

const program = new Command();

program
  .name('robin')
  .description('Robin Cowork — composable AI marketing pipelines')
  .version(pkg.version);

// ── Init ──────────────────────────────────────────────────────────────────
program
  .command('init')
  .description('Scaffold a Robin Cowork workspace in the current project')
  .option('--stack <stack>', 'Project stack preset', 'generic')
  .action(async (opts) => {
    const { init } = await import('../commands/init.js');
    await init(opts);
  });

// ── Pipeline ──────────────────────────────────────────────────────────────
const pipeline = program.command('pipeline').description('Manage composable pipelines');

pipeline
  .command('create <name>')
  .description('Create a pipeline from steps')
  .option('-s, --steps <steps>', 'Comma-separated step slugs (e.g., "research,write,seo-review,publish")')
  .option('-d, --description <desc>', 'Pipeline description')
  .action(async (name, opts) => {
    const { createPipelineCmd } = await import('../commands/pipeline.js');
    await createPipelineCmd(name, opts);
  });

pipeline
  .command('list')
  .description('List all pipelines')
  .action(async () => {
    const { listPipelinesCmd } = await import('../commands/pipeline.js');
    await listPipelinesCmd();
  });

pipeline
  .command('view <slug>')
  .description('View pipeline steps and config')
  .action(async (slug) => {
    const { viewPipelineCmd } = await import('../commands/pipeline.js');
    await viewPipelineCmd(slug);
  });

// ── Brief ─────────────────────────────────────────────────────────────────
const brief = program.command('brief').description('Manage briefs — units of work flowing through pipelines');

brief
  .command('create <title>')
  .description('Create a new brief')
  .option('-p, --pipeline <pipeline>', 'Pipeline to use')
  .option('-c, --campaign <campaign>', 'Campaign to group under')
  .option('--brand <brand>', 'Brand (robinflow, robinoffer, listrobin)')
  .option('--channel <channel>', 'Target channel')
  .option('--priority <priority>', 'Priority (low, normal, high, urgent)', 'normal')
  .option('--keywords <keywords>', 'Comma-separated keywords')
  .option('--audience <audience>', 'Target audience description')
  .option('--notes <notes>', 'Brief notes')
  .action(async (title, opts) => {
    const { createBriefCmd } = await import('../commands/brief.js');
    await createBriefCmd(title, opts);
  });

brief
  .command('list')
  .description('List briefs (kanban board view)')
  .option('--stage <stage>', 'Filter by current stage')
  .option('--campaign <campaign>', 'Filter by campaign')
  .option('--pipeline <pipeline>', 'Filter by pipeline')
  .option('--priority <priority>', 'Filter by priority')
  .option('--status <status>', 'Filter by status')
  .option('--board', 'Show grouped board view')
  .action(async (opts) => {
    const { listBriefsCmd } = await import('../commands/brief.js');
    await listBriefsCmd(opts);
  });

brief
  .command('view <id>')
  .description('View brief details and progress')
  .action(async (id) => {
    const { viewBriefCmd } = await import('../commands/brief.js');
    await viewBriefCmd(id);
  });

brief
  .command('run <id>')
  .description('Run the current pipeline step for this brief')
  .option('--dry-run', 'Preview without executing')
  .option('-p, --pipeline <pipeline>', 'Override pipeline')
  .action(async (id, opts) => {
    const { runBriefCmd } = await import('../commands/brief.js');
    await runBriefCmd(id, opts);
  });

brief
  .command('move <id> <step>')
  .description('Move a brief to a specific pipeline step')
  .action(async (id, step) => {
    const { moveBriefCmd } = await import('../commands/brief.js');
    await moveBriefCmd(id, step);
  });

brief
  .command('advance <id>')
  .description('Advance a brief to the next pipeline step')
  .action(async (id) => {
    const { advanceBriefCmd } = await import('../commands/brief.js');
    await advanceBriefCmd(id);
  });

// ── Campaign ──────────────────────────────────────────────────────────────
const campaign = program.command('campaign').description('Manage marketing campaigns (groups of briefs)');

campaign
  .command('create <name>')
  .description('Create a new campaign')
  .option('-t, --type <type>', 'Campaign type (content, outreach, seo, social, ads)', 'content')
  .option('--channel <channel>', 'Target channel (blog, email, social, directory)')
  .option('--brand <brand>', 'Brand/product (robinflow, robinoffer, listrobin)')
  .action(async (name, opts) => {
    const { createCampaign } = await import('../commands/campaign.js');
    await createCampaign(name, opts);
  });

campaign
  .command('list')
  .description('List all campaigns')
  .option('--status <status>', 'Filter by status (active, paused, completed)')
  .action(async (opts) => {
    const { listCampaigns } = await import('../commands/campaign.js');
    await listCampaigns(opts);
  });

campaign
  .command('view <id>')
  .description('View campaign details and metrics')
  .action(async (id) => {
    const { viewCampaign } = await import('../commands/campaign.js');
    await viewCampaign(id);
  });

// ── Channel ───────────────────────────────────────────────────────────────
const channel = program.command('channel').description('Manage publishing channels');

channel
  .command('create <name>')
  .description('Create a channel adapter')
  .option('-a, --adapter <adapter>', 'Adapter type (git-pr, api-post, file-write, webhook, manual)', 'manual')
  .option('--description <desc>', 'Channel description')
  .action(async (name, opts) => {
    const { createChannelCmd } = await import('../commands/channel.js');
    await createChannelCmd(name, opts);
  });

channel
  .command('list')
  .description('List all channels')
  .action(async () => {
    const { listChannelsCmd } = await import('../commands/channel.js');
    await listChannelsCmd();
  });

channel
  .command('view <slug>')
  .description('View channel config')
  .action(async (slug) => {
    const { viewChannelCmd } = await import('../commands/channel.js');
    await viewChannelCmd(slug);
  });

// ── Audience ──────────────────────────────────────────────────────────────
const audience = program.command('audience').description('Manage audience definitions');

audience
  .command('create <name>')
  .description('Create an audience definition')
  .option('--source <source>', 'Data source (manual, scrape, api)', 'manual')
  .option('--market <market>', 'Target market')
  .option('--role <role>', 'Target role')
  .option('--tags <tags>', 'Comma-separated tags')
  .option('--description <desc>', 'Audience description')
  .action(async (name, opts) => {
    const { createAudienceCmd } = await import('../commands/audience.js');
    await createAudienceCmd(name, opts);
  });

audience
  .command('list')
  .description('List all audiences')
  .action(async () => {
    const { listAudiencesCmd } = await import('../commands/audience.js');
    await listAudiencesCmd();
  });

// ── Job ───────────────────────────────────────────────────────────────────
const job = program.command('job').description('Manage scheduled jobs');

job
  .command('create <name>')
  .description('Create a new scheduled job')
  .option('-t, --template <template>', 'Job template to use')
  .option('--schedule <cron>', 'Cron schedule or frequency (e.g., "daily 2am", "4x/day")')
  .option('--campaign <id>', 'Link to a campaign')
  .action(async (name, opts) => {
    const { createJob } = await import('../commands/job.js');
    await createJob(name, opts);
  });

job
  .command('list')
  .description('List all jobs with status')
  .action(async () => {
    const { listJobs } = await import('../commands/job.js');
    await listJobs();
  });

job
  .command('run <name>')
  .description('Run a job immediately')
  .option('--dry-run', 'Preview without executing')
  .action(async (name, opts) => {
    const { runJob } = await import('../commands/job.js');
    await runJob(name, opts);
  });

job
  .command('schedule <name>')
  .description('Install or update the launchd schedule for a job')
  .action(async (name) => {
    const { scheduleJob } = await import('../commands/job.js');
    await scheduleJob(name);
  });

job
  .command('pause <name>')
  .description('Pause a scheduled job')
  .action(async (name) => {
    const { pauseJob } = await import('../commands/job.js');
    await pauseJob(name);
  });

job
  .command('resume <name>')
  .description('Resume a paused job')
  .action(async (name) => {
    const { resumeJob } = await import('../commands/job.js');
    await resumeJob(name);
  });

job
  .command('logs <name>')
  .description('View recent logs for a job')
  .option('-n, --lines <count>', 'Number of recent runs to show', '10')
  .action(async (name, opts) => {
    const { jobLogs } = await import('../commands/job.js');
    await jobLogs(name, opts);
  });

// ── Automation (kept for backward compat) ────────────────────────────────
const automation = program.command('automation').description('Manage multi-step automations (legacy)');

automation
  .command('create <name>')
  .description('Create an automation pipeline')
  .option('-t, --template <template>', 'Automation template')
  .option('--steps <steps>', 'Comma-separated step names')
  .action(async (name, opts) => {
    const { createAutomation } = await import('../commands/automation.js');
    await createAutomation(name, opts);
  });

automation
  .command('list')
  .description('List all automations')
  .action(async () => {
    const { listAutomations } = await import('../commands/automation.js');
    await listAutomations();
  });

automation
  .command('run <name>')
  .description('Run an automation')
  .option('--from <step>', 'Start from a specific step')
  .option('--dry-run', 'Preview without executing')
  .action(async (name, opts) => {
    const { runAutomation } = await import('../commands/automation.js');
    await runAutomation(name, opts);
  });

// ── Outreach (kept for backward compat) ──────────────────────────────────
const outreach = program.command('outreach').description('Manage outreach sequences (legacy)');

outreach
  .command('create <name>')
  .description('Create an outreach sequence')
  .option('--type <type>', 'Outreach type (cold-email, warm-intro, partnership, social-dm)', 'cold-email')
  .option('--template <template>', 'Message template')
  .action(async (name, opts) => {
    const { createOutreach } = await import('../commands/outreach.js');
    await createOutreach(name, opts);
  });

outreach
  .command('list')
  .description('List outreach sequences')
  .action(async () => {
    const { listOutreach } = await import('../commands/outreach.js');
    await listOutreach();
  });

outreach
  .command('send <name>')
  .description('Execute an outreach sequence')
  .option('--limit <count>', 'Max contacts to process', '50')
  .option('--dry-run', 'Preview messages without sending')
  .action(async (name, opts) => {
    const { sendOutreach } = await import('../commands/outreach.js');
    await sendOutreach(name, opts);
  });

// ── Import ───────────────────────────────────────────────────────────────
program
  .command('import')
  .description('Import jobs from ~/.claude/jobs/ into Robin format')
  .option('--source <path>', 'Source directory', '~/.claude/jobs')
  .action(async (opts) => {
    const { importJobs } = await import('../commands/import.js');
    await importJobs(opts);
  });

// ── Run ───────────────────────────────────────────────────────────────────
program
  .command('run <type> <name>')
  .description('Run any resource (job, automation, outreach, brief, campaign)')
  .option('--dry-run', 'Preview without executing')
  .action(async (type, name, opts) => {
    const { run } = await import('../commands/run.js');
    await run(type, name, opts);
  });

// ── Steps (reference) ────────────────────────────────────────────────────
program
  .command('steps')
  .description('List all available pipeline steps')
  .option('--category <cat>', 'Filter by category (research, create, review, distribute)')
  .action(async (opts) => {
    const { STEPS, CATEGORIES } = await import('../lib/steps.js');
    const entries = Object.entries(STEPS)
      .filter(([, s]) => !opts.category || s.category === opts.category);

    console.log('\n  Available Steps:\n');

    let currentCat = null;
    for (const [slug, step] of entries) {
      if (step.category !== currentCat) {
        currentCat = step.category;
        const cat = CATEGORIES[currentCat];
        console.log(`  ${cat ? cat.label.toUpperCase() : currentCat.toUpperCase()}`);
        console.log('  ' + '-'.repeat(60));
      }
      console.log(`  ${slug.padEnd(16)} ${step.name.padEnd(22)} ${step.description}`);
    }
    console.log();
  });

// ── Dashboard ─────────────────────────────────────────────────────────────
program
  .command('dashboard')
  .description('Workspace dashboard — pipelines, briefs, jobs')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    const { dashboard } = await import('../commands/dashboard.js');
    await dashboard(opts);
  });

// ── Status ────────────────────────────────────────────────────────────────
program
  .command('status')
  .description('Quick health check of all pipelines, briefs, and jobs')
  .action(async () => {
    const { status } = await import('../commands/status.js');
    await status();
  });

// ── Report ────────────────────────────────────────────────────────────────
program
  .command('report')
  .description('Usage and performance report')
  .option('--days <days>', 'Time window in days', '7')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    const { report } = await import('../commands/report.js');
    await report(opts);
  });

program.parse();
