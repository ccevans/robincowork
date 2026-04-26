import { createPipeline, listPipelines, getPipeline, validatePipeline, resolveSteps } from '../lib/pipelines.js';
import { STEPS } from '../lib/steps.js';

export async function createPipelineCmd(name, opts) {
  try {
    const { slug, filePath, pipeline } = createPipeline(name, opts);
    const stepNames = pipeline.steps.map(s => {
      const def = STEPS[s.step || s];
      return def ? def.name : s.step || s;
    });

    console.log(`\n  Created pipeline: ${slug}`);
    console.log(`  Steps: ${stepNames.join(' -> ')}`);
    console.log(`  File: ${filePath}\n`);
  } catch (err) {
    console.error(`\n  Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

export async function listPipelinesCmd() {
  const pipelines = listPipelines();

  if (pipelines.length === 0) {
    console.log('\n  No pipelines found. Create one with: robin pipeline create my-pipeline --steps "research,write,review"\n');
    return;
  }

  console.log(`\n  Pipelines (${pipelines.length}):\n`);
  console.log('  Slug                          Steps');
  console.log('  ' + '-'.repeat(65));

  for (const p of pipelines) {
    const stepList = (p.steps || []).map(s => s.step || s).join(' -> ');
    console.log(`  ${(p.slug || '').padEnd(30)} ${stepList}`);
  }
  console.log();
}

export async function viewPipelineCmd(slug) {
  const pipeline = getPipeline(slug);
  if (!pipeline) {
    console.log(`\n  Pipeline "${slug}" not found.\n`);
    return;
  }

  const { valid, errors } = validatePipeline(pipeline);
  const resolved = resolveSteps(pipeline);

  console.log(`\n  ${pipeline.name || pipeline.slug}`);
  console.log(`  ${'='.repeat(40)}`);
  if (pipeline.description) console.log(`  ${pipeline.description}`);
  console.log(`  Status: ${valid ? 'valid' : 'INVALID — ' + errors.join(', ')}`);
  console.log();

  console.log('  Steps:');
  for (const step of resolved) {
    console.log(`    ${step.order}. [${step.category}] ${step.name}`);
    console.log(`       Agent: ${step.agent}  |  Skills: ${step.skills.join(', ')}`);
    console.log(`       Timeout: ${step.config.timeout_secs}s  |  Max turns: ${step.config.max_turns}  |  Budget: $${step.config.max_budget_usd}`);
  }
  console.log();
}
