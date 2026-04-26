import { createCampaignFile, listAllCampaigns, getCampaign } from '../lib/campaigns.js';

export async function createCampaign(name, opts) {
  const { id, filePath } = createCampaignFile(name, opts);
  console.log(`\n  Created campaign ${id}: "${name}"`);
  console.log(`  Type: ${opts.type || 'content'}`);
  console.log(`  File: ${filePath}\n`);
}

export async function listCampaigns(opts) {
  const campaigns = listAllCampaigns(opts.status);

  if (campaigns.length === 0) {
    console.log('\n  No campaigns found. Create one with: robin campaign create "Name"\n');
    return;
  }

  console.log(`\n  Campaigns (${campaigns.length}):\n`);
  for (const c of campaigns) {
    const statusIcon = { draft: ' ', active: '*', paused: '~', completed: '+', archived: '-' }[c.status] || ' ';
    console.log(`  [${statusIcon}] ${c.id}  ${c.name.padEnd(30)}  ${c.type.padEnd(10)}  ${c.status}`);
  }
  console.log();
}

export async function viewCampaign(id) {
  const c = getCampaign(id);
  if (!c) {
    console.log(`\n  Campaign ${id} not found.\n`);
    return;
  }

  console.log(`\n  ${c.id}: ${c.name}`);
  console.log(`  ${'─'.repeat(40)}`);
  console.log(`  Type:     ${c.type}`);
  console.log(`  Status:   ${c.status}`);
  console.log(`  Channel:  ${c.channel || '—'}`);
  console.log(`  Brand:    ${c.brand || '—'}`);
  console.log(`  Created:  ${c.created}`);
  console.log(`  Updated:  ${c.updated}`);
  if (c.jobs?.length) console.log(`  Jobs:     ${c.jobs.join(', ')}`);
  if (c.automations?.length) console.log(`  Automations: ${c.automations.join(', ')}`);
  console.log(`\n  Metrics:`);
  console.log(`    Pieces produced:  ${c.metrics?.pieces_produced || 0}`);
  console.log(`    Leads generated:  ${c.metrics?.leads_generated || 0}`);
  console.log(`    Messages sent:    ${c.metrics?.messages_sent || 0}`);
  console.log(`    Total cost:       $${(c.metrics?.total_cost_usd || 0).toFixed(2)}`);
  console.log();
}
