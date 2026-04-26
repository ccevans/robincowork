import { listAllJobs } from '../lib/jobs.js';
import { listAllCampaigns } from '../lib/campaigns.js';
import { listPipelines } from '../lib/pipelines.js';
import { listBriefs } from '../lib/briefs.js';
import { listChannels } from '../lib/channels.js';

export async function status() {
  const pipelines = listPipelines();
  const briefs = listBriefs();
  const jobs = listAllJobs();
  const campaigns = listAllCampaigns();
  const channels = listChannels();

  const openBriefs = briefs.filter(b => b.status !== 'done' && b.status !== 'archived');
  const doneBriefs = briefs.filter(b => b.status === 'done');
  const healthy = jobs.filter(j => j.state?.last_status === 'ok' && (j.state?.consecutive_errors || 0) === 0);
  const failing = jobs.filter(j => (j.state?.consecutive_errors || 0) > 0);
  const neverRun = jobs.filter(j => !j.state?.last_run);

  console.log('\n  Robin Cowork — Status\n');
  console.log(`  Pipelines:  ${pipelines.length}`);
  console.log(`  Briefs:     ${briefs.length} (${openBriefs.length} open, ${doneBriefs.length} done)`);
  console.log(`  Campaigns:  ${campaigns.length} (${campaigns.filter(c => c.status === 'active').length} active)`);
  console.log(`  Channels:   ${channels.length}`);
  console.log(`  Jobs:       ${jobs.length} (${healthy.length} healthy, ${failing.length} failing, ${neverRun.length} never run)`);

  // Show briefs in progress
  if (openBriefs.length > 0) {
    console.log('\n  Open briefs:');
    for (const b of openBriefs.slice(0, 10)) {
      const pri = b.priority === 'urgent' ? ' !!' : b.priority === 'high' ? ' !' : '';
      console.log(`    ${b.id}  ${b.title.substring(0, 35).padEnd(36)} stage:${b.stage || '-'}${pri}`);
    }
    if (openBriefs.length > 10) {
      console.log(`    ... and ${openBriefs.length - 10} more`);
    }
  }

  if (failing.length > 0) {
    console.log('\n  Failing jobs:');
    for (const j of failing) {
      console.log(`    ${j.slug}: ${j.state.consecutive_errors} consecutive errors (last: ${j.state.last_status})`);
    }
  }

  console.log();
}
