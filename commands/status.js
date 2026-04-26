import { listAllJobs } from '../lib/jobs.js';
import { listAllCampaigns } from '../lib/campaigns.js';
import { listAllAutomations } from '../lib/automations.js';
import { listAllOutreach } from '../lib/outreach.js';

export async function status() {
  const jobs = listAllJobs();
  const campaigns = listAllCampaigns();
  const automations = listAllAutomations();
  const outreach = listAllOutreach();

  const healthy = jobs.filter(j => j.state?.last_status === 'ok' && (j.state?.consecutive_errors || 0) === 0);
  const failing = jobs.filter(j => (j.state?.consecutive_errors || 0) > 0);
  const neverRun = jobs.filter(j => !j.state?.last_run);

  console.log('\n  Robin Cowork — Status\n');
  console.log(`  Campaigns:    ${campaigns.length} (${campaigns.filter(c => c.status === 'active').length} active)`);
  console.log(`  Jobs:         ${jobs.length} (${healthy.length} healthy, ${failing.length} failing, ${neverRun.length} never run)`);
  console.log(`  Automations:  ${automations.length}`);
  console.log(`  Outreach:     ${outreach.length}`);

  if (failing.length > 0) {
    console.log('\n  Failing jobs:');
    for (const j of failing) {
      console.log(`    ${j.slug}: ${j.state.consecutive_errors} consecutive errors (last: ${j.state.last_status})`);
    }
  }

  console.log();
}
