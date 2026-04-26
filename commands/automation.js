import { createAutomationFile, listAllAutomations } from '../lib/automations.js';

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
  console.log(`\n  Running automation: ${name}${opts.dryRun ? ' [DRY RUN]' : ''}...`);
  console.log('  (Automation runner not yet implemented — coming in v0.2)\n');
}
