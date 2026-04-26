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
  .description('Robin Cowork — your AI marketing team')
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

// ── Campaign ──────────────────────────────────────────────────────────────
const campaign = program.command('campaign').description('Manage marketing campaigns');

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

// ── Automation ────────────────────────────────────────────────────────────
const automation = program.command('automation').description('Manage multi-step automations');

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

// ── Outreach ──────────────────────────────────────────────────────────────
const outreach = program.command('outreach').description('Manage outreach sequences');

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
  .description('Run any resource (job, automation, outreach, campaign)')
  .option('--dry-run', 'Preview without executing')
  .action(async (type, name, opts) => {
    const { run } = await import('../commands/run.js');
    await run(type, name, opts);
  });

// ── Dashboard ─────────────────────────────────────────────────────────────
program
  .command('dashboard')
  .description('Open the workspace dashboard')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    const { dashboard } = await import('../commands/dashboard.js');
    await dashboard(opts);
  });

// ── Status ────────────────────────────────────────────────────────────────
program
  .command('status')
  .description('Quick health check of all jobs and automations')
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
