import { createOutreachFile, listAllOutreach } from '../lib/outreach.js';

export async function createOutreach(name, opts) {
  const { slug, filePath, sequence } = createOutreachFile(name, opts);
  console.log(`\n  Created outreach sequence: ${slug}`);
  console.log(`  Type: ${sequence.type}`);
  console.log(`  Steps: ${sequence.steps.map(s => s.name).join(' → ')}`);
  console.log(`  File: ${filePath}\n`);
}

export async function listOutreach() {
  const sequences = listAllOutreach();

  if (sequences.length === 0) {
    console.log('\n  No outreach sequences found. Create one with: robin outreach create my-sequence\n');
    return;
  }

  console.log(`\n  Outreach Sequences (${sequences.length}):\n`);
  for (const s of sequences) {
    const metrics = `sent:${s.metrics?.total_sent || 0} replied:${s.metrics?.total_replied || 0}`;
    console.log(`  ${s.slug.padEnd(25)} ${s.type.padEnd(15)} ${metrics}`);
  }
  console.log();
}

export async function sendOutreach(name, opts) {
  console.log(`\n  Sending outreach: ${name}${opts.dryRun ? ' [DRY RUN]' : ''}`);
  console.log(`  Limit: ${opts.limit} contacts`);
  console.log('  (Outreach sender not yet implemented — coming in v0.2)\n');
}
