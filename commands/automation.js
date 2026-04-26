import { createAutomationFile, listAllAutomations, getAutomation } from '../lib/automations.js';
import { findProjectRoot } from '../lib/config.js';
import { existsSync } from 'fs';
import { join } from 'path';

export async function createAutomation(name, opts) {
  const { slug, filePath, automation } = createAutomationFile(name, opts);
  console.log(`\n  Created automation: ${slug}`);
  console.log(`  Steps: ${automation.steps.map(s => s.name).join(' → ')}`);
  console.log(`  File: ${filePath}\n`);
}

export async function listAutomations() {
  const automations = listAllAutomations();

  if (automations.length === 0) {
    console.log('\n  No automations found. Create one with: robin automation create my-pipeline\n');
    return;
  }

  console.log(`\n  Automations (${automations.length}):\n`);
  for (const a of automations) {
    const steps = a.steps?.map(s => s.name).join(' → ') || '—';
    const status = a.state?.last_status || 'never run';
    console.log(`  ${a.slug.padEnd(25)} ${steps.padEnd(40)} ${status}`);
  }
  console.log();
}

export async function runAutomation(name, opts) {
  const automation = getAutomation(name);
  if (!automation) {
    console.log(`\n  Automation "${name}" not found.\n`);
    return;
  }

  const root = findProjectRoot();
  const runnerPath = join(root, '.robin', 'automation-runner.mjs');

  if (!existsSync(runnerPath)) {
    console.log('  Automation runner not found at .robin/automation-runner.mjs — run `robin init` first.\n');
    return;
  }

  const runnerArgs = [runnerPath, '--automation', automation.slug];
  if (opts.from) runnerArgs.push('--from', opts.from);
  if (opts.dryRun) runnerArgs.push('--dry-run');

  console.log(`\n  ${opts.dryRun ? '[DRY RUN] ' : ''}Running automation: ${automation.slug}...\n`);

  try {
    const { spawnSync } = await import('child_process');
    const totalTimeout = (automation.config?.total_timeout_secs || 7200) + 300;
    const result = spawnSync('node', runnerArgs, {
      cwd: root,
      stdio: 'inherit',
      timeout: totalTimeout * 1000,
    });

    if (result.status !== 0 && !opts.dryRun) {
      console.error(`\n  Automation exited with code ${result.status}\n`);
    }
  } catch (err) {
    console.error(`  Automation failed: ${err.message}\n`);
  }
}
