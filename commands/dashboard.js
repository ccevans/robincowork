import { listAllJobs } from '../lib/jobs.js';
import { listAllCampaigns } from '../lib/campaigns.js';
import { listAllAutomations } from '../lib/automations.js';
import { listAllOutreach } from '../lib/outreach.js';

export async function dashboard(opts) {
  const jobs = listAllJobs();
  const campaigns = listAllCampaigns();
  const automations = listAllAutomations();
  const outreach = listAllOutreach();

  if (opts.json) {
    console.log(JSON.stringify({ campaigns, jobs, automations, outreach }, null, 2));
    return;
  }

  console.log('\n  ╔══════════════════════════════════════════╗');
  console.log('  ║       Robin Cowork — Dashboard           ║');
  console.log('  ╚══════════════════════════════════════════╝\n');

  // Campaigns
  console.log('  CAMPAIGNS');
  console.log('  ' + '─'.repeat(50));
  if (campaigns.length === 0) {
    console.log('  (none)');
  } else {
    for (const c of campaigns.slice(0, 10)) {
      console.log(`  ${c.id}  ${c.name.padEnd(25)}  ${c.type.padEnd(10)}  ${c.status}`);
    }
  }

  // Jobs
  console.log('\n  JOBS');
  console.log('  ' + '─'.repeat(50));
  if (jobs.length === 0) {
    console.log('  (none)');
  } else {
    for (const j of jobs) {
      const icon = j.state?.last_status === 'ok' ? '+' : j.state?.consecutive_errors > 0 ? '!' : ' ';
      console.log(`  [${icon}] ${j.slug.padEnd(27)} ${(j.schedule || '—').padEnd(15)} ${j.state?.last_status || '—'}`);
    }
  }

  // Automations
  console.log('\n  AUTOMATIONS');
  console.log('  ' + '─'.repeat(50));
  if (automations.length === 0) {
    console.log('  (none)');
  } else {
    for (const a of automations) {
      const steps = a.steps?.length || 0;
      console.log(`  ${a.slug.padEnd(27)} ${steps} steps  ${a.state?.last_status || '—'}`);
    }
  }

  // Outreach
  console.log('\n  OUTREACH');
  console.log('  ' + '─'.repeat(50));
  if (outreach.length === 0) {
    console.log('  (none)');
  } else {
    for (const s of outreach) {
      console.log(`  ${s.slug.padEnd(27)} ${s.type.padEnd(12)} sent:${s.metrics?.total_sent || 0}`);
    }
  }

  console.log();
}
