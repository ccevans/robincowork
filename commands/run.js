export async function run(type, name, opts) {
  const runners = {
    job: () => import('./job.js').then(m => m.runJob(name, opts)),
    automation: () => import('./automation.js').then(m => m.runAutomation(name, opts)),
    outreach: () => import('./outreach.js').then(m => m.sendOutreach(name, opts)),
    brief: () => import('./brief.js').then(m => m.runBriefCmd(name, opts)),
  };

  if (!runners[type]) {
    console.log(`\n  Unknown type: ${type}. Use: job, automation, outreach, or brief\n`);
    return;
  }

  await runners[type]();
}
