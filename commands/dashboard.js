import { listAllJobs } from '../lib/jobs.js';
import { listAllCampaigns } from '../lib/campaigns.js';
import { listAllAutomations } from '../lib/automations.js';
import { listAllOutreach } from '../lib/outreach.js';
import { listPipelines } from '../lib/pipelines.js';
import { listBriefs } from '../lib/briefs.js';
import { listChannels } from '../lib/channels.js';
import { listAudiences } from '../lib/audiences.js';
import { STEPS } from '../lib/steps.js';

export async function dashboard(opts) {
  const pipelines = listPipelines();
  const briefs = listBriefs();
  const jobs = listAllJobs();
  const campaigns = listAllCampaigns();
  const channels = listChannels();
  const audiences = listAudiences();
  const automations = listAllAutomations();
  const outreach = listAllOutreach();

  if (opts.json) {
    console.log(JSON.stringify({ pipelines, briefs, jobs, campaigns, channels, audiences, automations, outreach }, null, 2));
    return;
  }

  console.log('\n  ====================================================');
  console.log('       Robin Cowork — Dashboard');
  console.log('  ====================================================\n');

  // Pipelines
  console.log('  PIPELINES');
  console.log('  ' + '-'.repeat(55));
  if (pipelines.length === 0) {
    console.log('  (none) — robin pipeline create my-pipeline --steps "research,write,review"');
  } else {
    for (const p of pipelines) {
      const steps = (p.steps || []).map(s => s.step || s).join(' -> ');
      console.log(`  ${(p.slug || '').padEnd(25)} ${steps}`);
    }
  }

  // Briefs — board view
  console.log('\n  BRIEFS');
  console.log('  ' + '-'.repeat(55));
  if (briefs.length === 0) {
    console.log('  (none) — robin brief create "My Task" --pipeline blog-content');
  } else {
    const openBriefs = briefs.filter(b => b.status !== 'done');
    const doneBriefs = briefs.filter(b => b.status === 'done');

    // Group open briefs by stage
    const stageMap = new Map();
    for (const b of openBriefs) {
      const stage = b.stage || '(unassigned)';
      if (!stageMap.has(stage)) stageMap.set(stage, []);
      stageMap.get(stage).push(b);
    }

    for (const [stage, items] of stageMap) {
      const stepDef = STEPS[stage];
      const label = stepDef ? stepDef.name : stage;
      console.log(`  [${label}] ${items.map(b => b.id).join(', ')}`);
    }
    if (doneBriefs.length > 0) {
      console.log(`  [Done] ${doneBriefs.length} completed`);
    }
  }

  // Jobs
  console.log('\n  JOBS');
  console.log('  ' + '-'.repeat(55));
  if (jobs.length === 0) {
    console.log('  (none)');
  } else {
    for (const j of jobs) {
      const icon = j.state?.last_status === 'ok' ? '+' : j.state?.consecutive_errors > 0 ? '!' : ' ';
      console.log(`  [${icon}] ${j.slug.padEnd(27)} ${(j.schedule || '-').padEnd(15)} ${j.state?.last_status || '-'}`);
    }
  }

  // Campaigns
  console.log('\n  CAMPAIGNS');
  console.log('  ' + '-'.repeat(55));
  if (campaigns.length === 0) {
    console.log('  (none)');
  } else {
    for (const c of campaigns.slice(0, 10)) {
      console.log(`  ${c.id}  ${c.name.padEnd(25)}  ${c.type.padEnd(10)}  ${c.status}`);
    }
  }

  // Channels
  console.log('\n  CHANNELS');
  console.log('  ' + '-'.repeat(55));
  if (channels.length === 0) {
    console.log('  (none)');
  } else {
    for (const ch of channels) {
      console.log(`  ${(ch.slug || '').padEnd(20)} ${(ch.adapter || '-').padEnd(12)} ${ch.description || ''}`);
    }
  }

  // Audiences
  if (audiences.length > 0) {
    console.log('\n  AUDIENCES');
    console.log('  ' + '-'.repeat(55));
    for (const a of audiences) {
      console.log(`  ${(a.slug || '').padEnd(25)} ${(a.source || '-').padEnd(12)} count:${a.count || 0}`);
    }
  }

  // Legacy: automations & outreach
  if (automations.length > 0) {
    console.log('\n  AUTOMATIONS (legacy)');
    console.log('  ' + '-'.repeat(55));
    for (const a of automations) {
      const steps = a.steps?.length || 0;
      console.log(`  ${a.slug.padEnd(27)} ${steps} steps  ${a.state?.last_status || '-'}`);
    }
  }

  if (outreach.length > 0) {
    console.log('\n  OUTREACH (legacy)');
    console.log('  ' + '-'.repeat(55));
    for (const s of outreach) {
      console.log(`  ${s.slug.padEnd(27)} ${s.type.padEnd(12)} sent:${s.metrics?.total_sent || 0}`);
    }
  }

  console.log();
}
