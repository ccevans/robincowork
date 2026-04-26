import { createJobFile, listAllJobs, getJob, installPlist } from '../lib/jobs.js';
import { loadConfig, findProjectRoot } from '../lib/config.js';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

export async function createJob(name, opts) {
  const { slug, configPath, promptPath } = createJobFile(name, opts);
  console.log(`\n  Created job: ${slug}`);
  console.log(`  Config: ${configPath}`);
  console.log(`  Prompt: ${promptPath}`);
  console.log(`\n  Next: edit the prompt file, then run: robin job schedule ${slug}\n`);
}

export async function listJobs() {
  const jobs = listAllJobs();

  if (jobs.length === 0) {
    console.log('\n  No jobs found. Create one with: robin job create my-job\n');
    return;
  }

  console.log(`\n  Jobs (${jobs.length}):\n`);
  console.log('  Name                          Schedule          Status         Errors');
  console.log('  ' + '─'.repeat(75));

  for (const j of jobs) {
    const status = j.state?.last_status || 'never run';
    const errors = j.state?.consecutive_errors || 0;
    const enabled = j.enabled !== false ? ' ' : 'x';
    console.log(
      `  [${enabled}] ${j.slug.padEnd(27)} ${(j.schedule || '—').padEnd(17)} ${status.padEnd(14)} ${errors > 0 ? errors + ' consecutive' : '—'}`
    );
  }
  console.log();
}

export async function runJob(name, opts) {
  const job = getJob(name);
  if (!job) {
    console.log(`\n  Job "${name}" not found.\n`);
    return;
  }

  if (opts.dryRun) {
    console.log(`\n  [DRY RUN] Would run job: ${job.slug}`);
    console.log(`  Max turns: ${job.config?.max_turns || 100}`);
    console.log(`  Budget: $${job.config?.max_budget_usd || 10}`);
    console.log(`  Timeout: ${job.config?.timeout_secs || 3600}s\n`);
    return;
  }

  console.log(`\n  Running job: ${job.slug}...`);
  const root = findProjectRoot();
  const runnerPath = join(root, '.robin', 'runner.mjs');

  if (!existsSync(runnerPath)) {
    console.log('  Runner not found. Run `robin init` first.\n');
    return;
  }

  try {
    execSync(`node "${runnerPath}" --job ${job.slug}`, {
      cwd: root,
      stdio: 'inherit',
      timeout: (job.config?.timeout_secs || 3600) * 1000,
    });
  } catch (err) {
    console.error(`  Job failed: ${err.message}\n`);
  }
}

export async function scheduleJob(name) {
  const job = getJob(name);
  if (!job) {
    console.log(`\n  Job "${name}" not found.\n`);
    return;
  }

  const root = findProjectRoot();
  const config = loadConfig(root);
  const { label, plistPath } = installPlist(job, config);

  console.log(`\n  Scheduled job: ${job.slug}`);
  console.log(`  Schedule: ${job.schedule}`);
  console.log(`  Label: ${label}`);
  console.log(`  Plist: ${plistPath}\n`);
}

export async function pauseJob(name) {
  const label = `com.robin.${name}`;
  const uid = execSync('id -u', { encoding: 'utf8' }).trim();
  try {
    execSync(`launchctl bootout gui/${uid}/${label}`, { stdio: 'pipe' });
    console.log(`\n  Paused job: ${name}\n`);
  } catch {
    console.log(`\n  Job ${name} is not currently scheduled.\n`);
  }
}

export async function resumeJob(name) {
  const label = `com.robin.${name}`;
  const plistPath = join(process.env.HOME, 'Library', 'LaunchAgents', `${label}.plist`);

  if (!existsSync(plistPath)) {
    console.log(`\n  No plist found for ${name}. Run: robin job schedule ${name}\n`);
    return;
  }

  const uid = execSync('id -u', { encoding: 'utf8' }).trim();
  try { execSync(`launchctl bootout gui/${uid}/${label}`, { stdio: 'pipe' }); } catch {}
  execSync(`launchctl bootstrap gui/${uid} "${plistPath}"`, { stdio: 'pipe' });
  console.log(`\n  Resumed job: ${name}\n`);
}

export async function jobLogs(name, opts) {
  const root = findProjectRoot();
  const logPath = join(root, '.robin', 'logs', `${name}.jsonl`);

  if (!existsSync(logPath)) {
    console.log(`\n  No logs found for job: ${name}\n`);
    return;
  }

  const lines = readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean);
  const count = parseInt(opts.lines, 10) || 10;
  const recent = lines.slice(-count);

  console.log(`\n  Recent runs for ${name} (last ${recent.length}):\n`);
  for (const line of recent) {
    try {
      const entry = JSON.parse(line);
      const dur = entry.durationMs ? `${Math.round(entry.durationMs / 1000)}s` : '—';
      const cost = entry.costUsd != null ? `$${entry.costUsd.toFixed(2)}` : '—';
      const tokens = entry.usage?.output_tokens ? `${(entry.usage.output_tokens / 1000).toFixed(1)}K out` : '';
      console.log(`  ${entry.timestamp}  ${entry.status.padEnd(8)}  ${dur.padEnd(6)}  ${cost.padEnd(8)}  ${tokens}`);
    } catch {}
  }
  console.log();
}
