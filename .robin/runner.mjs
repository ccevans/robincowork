#!/usr/bin/env node

/**
 * Robin Cowork Job & Brief Runner
 *
 * Standalone Node script invoked by CLI (`robin job run` or `robin brief run`)
 * and launchd. Reads YAML configs and executes them via the Claude Agent SDK.
 *
 * Usage:
 *   node .robin/runner.mjs --job <slug> [--dry-run]
 *   node .robin/runner.mjs --brief <id> [--pipeline <slug>] [--dry-run]
 *
 * Ported from ~/.claude/jobs/job-runner.mjs with the same reliability
 * features: caffeinate-compatible, network preflight, lock acquisition,
 * retry on instant crash, hard timeout with wall-clock polling, and
 * SIGTERM/SIGINT cleanup.
 */

// Prevent "nested session" error when invoked from inside Claude Code
delete process.env.CLAUDECODE;

import { query } from '@anthropic-ai/claude-agent-sdk';
import { readFile, appendFile, writeFile, mkdir, unlink } from 'fs/promises';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { execSync } from 'child_process';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Project root is parent of .robin/
const PROJECT_ROOT = resolve(__dirname, '..');

// ─── CLI args ────────────────────────────────────────────────────────────────

const jobIdx = process.argv.indexOf('--job');
const jobSlug = jobIdx !== -1 ? process.argv[jobIdx + 1] : null;

const briefIdx = process.argv.indexOf('--brief');
const briefId = briefIdx !== -1 ? process.argv[briefIdx + 1] : null;

const pipelineIdx = process.argv.indexOf('--pipeline');
const pipelineOverride = pipelineIdx !== -1 ? process.argv[pipelineIdx + 1] : null;

const dryRun = process.argv.includes('--dry-run');

if (!jobSlug && !briefId) {
  console.error('Usage: node .robin/runner.mjs --job <slug> [--dry-run]');
  console.error('       node .robin/runner.mjs --brief <id> [--pipeline <slug>] [--dry-run]');
  process.exit(1);
}

// ─── Mode dispatch ───────────────────────────────────────────────────────────

if (briefId) {
  await runBriefMode();
} else {
  await runJobMode();
}

// ═══════════════════════════════════════════════════════════════════════════════
// BRIEF MODE — runs the current pipeline step for a brief
// ═══════════════════════════════════════════════════════════════════════════════

async function runBriefMode() {
  // Load brief
  const briefsDir = join(PROJECT_ROOT, '.robin', 'briefs');
  if (!existsSync(briefsDir)) {
    console.error(`Briefs directory not found: ${briefsDir}`);
    process.exit(1);
  }

  const { readdirSync } = await import('fs');
  const briefEntry = readdirSync(briefsDir).find(f => f.startsWith(briefId));
  if (!briefEntry) {
    console.error(`Brief ${briefId} not found`);
    process.exit(1);
  }

  const briefPath = join(briefsDir, briefEntry, 'brief.yml');
  let brief;
  try {
    brief = yaml.load(readFileSync(briefPath, 'utf8'));
  } catch (err) {
    console.error(`Failed to load brief: ${briefPath}`, err.message);
    process.exit(1);
  }

  const pipelineSlug = pipelineOverride || brief.pipeline;
  if (!pipelineSlug) {
    console.error(`Brief ${briefId} has no pipeline assigned`);
    process.exit(1);
  }

  // Load pipeline
  const pipelinePath = join(PROJECT_ROOT, '.robin', 'pipelines', `${pipelineSlug}.yml`);
  let pipeline;
  try {
    pipeline = yaml.load(readFileSync(pipelinePath, 'utf8'));
  } catch (err) {
    console.error(`Failed to load pipeline: ${pipelinePath}`, err.message);
    process.exit(1);
  }

  // Load step registry
  const stepsModule = await import(join(PROJECT_ROOT, 'lib', 'steps.js'));
  const STEPS = stepsModule.STEPS;

  // Find current step
  const currentStage = brief.stage;
  if (!currentStage) {
    console.error(`Brief ${briefId} has no current stage`);
    process.exit(1);
  }

  const stepDef = STEPS[currentStage];
  if (!stepDef) {
    console.error(`Unknown step: ${currentStage}`);
    process.exit(1);
  }

  // Find per-step overrides from pipeline
  const pipelineStep = pipeline.steps.find(s => (s.step || s) === currentStage) || {};
  const skills = pipelineStep.skills || stepDef.skills;
  const stepConfig = { ...stepDef.default_config, ...(pipelineStep.config || {}) };

  // Dry-run mode
  if (dryRun) {
    console.log(`\n=== DRY RUN: brief ${briefId} ===\n`);
    console.log(`  Brief:    ${brief.title}`);
    console.log(`  Pipeline: ${pipelineSlug}`);
    console.log(`  Stage:    ${currentStage} (${stepDef.name})`);
    console.log(`  Agent:    ${stepDef.agent}`);
    console.log(`  Skills:   ${skills.join(', ')}`);
    console.log(`  Config:   maxTurns=${stepConfig.max_turns}, timeout=${stepConfig.timeout_secs}s, budget=$${stepConfig.max_budget_usd}`);

    // Show pipeline progress
    const stepSlugs = pipeline.steps.map(s => s.step || s);
    const currentIdx = stepSlugs.indexOf(currentStage);
    console.log(`\n  Progress: ${stepSlugs.map((s, i) => i === currentIdx ? `[${s}]` : s).join(' -> ')}`);

    // Check for artifacts from previous steps
    const briefDir = join(briefsDir, briefEntry);
    const artifacts = readdirSync(briefDir).filter(f => f !== 'brief.yml');
    if (artifacts.length > 0) {
      console.log(`  Artifacts: ${artifacts.join(', ')}`);
    }

    console.log(`\n  DRY RUN COMPLETE\n`);
    process.exit(0);
  }

  // Build prompt
  const briefDir = join(briefsDir, briefEntry);
  let prompt = `You are executing the "${currentStage}" step of the "${pipelineSlug}" pipeline.\n\n`;
  prompt += `## Brief\n`;
  prompt += `- ID: ${brief.id}\n`;
  prompt += `- Title: ${brief.title}\n`;
  prompt += `- Pipeline: ${pipelineSlug}\n`;
  prompt += `- Current Step: ${currentStage} (${stepDef.name})\n`;
  prompt += `- Description: ${stepDef.description}\n`;

  if (brief.context) {
    prompt += `\n## Context\n`;
    if (brief.context.keywords?.length) prompt += `- Keywords: ${brief.context.keywords.join(', ')}\n`;
    if (brief.context.target_audience) prompt += `- Target Audience: ${brief.context.target_audience}\n`;
    if (brief.context.notes) prompt += `- Notes: ${brief.context.notes}\n`;
  }

  // Include artifacts from previous steps
  const artifacts = readdirSync(briefDir).filter(f => f !== 'brief.yml');
  for (const artifact of artifacts) {
    try {
      const content = readFileSync(join(briefDir, artifact), 'utf8');
      if (content.length < 10000) {
        prompt += `\n## Previous artifact: ${artifact}\n\n${content}\n`;
      } else {
        prompt += `\n## Previous artifact: ${artifact} (truncated to first 5000 chars)\n\n${content.substring(0, 5000)}\n`;
      }
    } catch {}
  }

  // Check for step-specific prompt file
  const stepPromptPath = join(PROJECT_ROOT, '.robin', 'pipelines', 'prompts', `${pipelineSlug}-${currentStage}.md`);
  if (existsSync(stepPromptPath)) {
    const stepPrompt = readFileSync(stepPromptPath, 'utf8');
    prompt += `\n## Step Instructions\n\n${stepPrompt}\n`;
  }

  prompt += `\n## Your Task\n\nExecute the "${currentStage}" step for this brief. ${stepDef.description}.\n`;
  prompt += `Save any output artifacts to: ${briefDir}/\n`;
  prompt += `When complete, provide a summary of what was accomplished.\n`;

  // Build system prompt from skill files
  const systemParts = [];
  for (const skill of skills) {
    const skillPath = join(PROJECT_ROOT, '.robin', 'skills', skill, 'SKILL.md');
    if (existsSync(skillPath)) {
      try {
        const content = readFileSync(skillPath, 'utf8');
        systemParts.push(`# Skill: ${skill}\n\n${content}`);
      } catch {}
    }
  }
  const systemPrompt = systemParts.join('\n\n---\n\n');

  // Execute
  const runName = `brief-${briefId}-${currentStage}`;
  console.log(`\nBrief ${briefId}: running step "${currentStage}" (${stepDef.name})\n`);

  // ── Condition / Preflight checks ──────────────────────────────────────────
  if (pipelineStep.preflight) {
    try {
      execSync(pipelineStep.preflight, { cwd: PROJECT_ROOT, stdio: 'pipe', timeout: 30000 });
      console.log(`  Preflight passed: ${pipelineStep.preflight}`);
    } catch {
      console.log(`  Preflight failed — skipping step "${currentStage}"`);
      const skipResult = { status: 'skipped', result: 'Preflight check failed', usage: null, durationMs: 0, costUsd: 0 };
      await advanceBrief(brief, briefPath, pipeline, currentStage, briefId, skipResult);
      process.exit(0);
    }
  }

  if (pipelineStep.condition) {
    // Evaluate condition against previous step context
    const previousArtifacts = readdirSync(briefDir).filter(f => f.endsWith('-result.md'));
    const previousResult = previousArtifacts.length > 0
      ? readFileSync(join(briefDir, previousArtifacts[previousArtifacts.length - 1]), 'utf8')
      : '';
    const previous = { status: 'ok', result: previousResult };
    try {
      const conditionFn = new Function('previous', `return !!(${pipelineStep.condition})`);
      const conditionResult = conditionFn(previous);
      if (!conditionResult) {
        console.log(`  Condition not met — skipping step "${currentStage}"`);
        const skipResult = { status: 'skipped', result: `Condition not met: ${pipelineStep.condition}`, usage: null, durationMs: 0, costUsd: 0 };
        await advanceBrief(brief, briefPath, pipeline, currentStage, briefId, skipResult);
        process.exit(0);
      }
    } catch (err) {
      console.error(`  Condition evaluation error: ${err.message}`);
    }
  }

  let result;

  // ── Shell step — run command directly, no SDK ─────────────────────────────
  if (pipelineStep.command || pipelineStep.type === 'shell') {
    const shellStart = Date.now();
    try {
      const output = execSync(pipelineStep.command, {
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
        timeout: (stepConfig.timeout_secs || 300) * 1000,
      });
      result = { status: 'ok', result: output, usage: null, durationMs: Date.now() - shellStart, costUsd: 0 };
    } catch (err) {
      result = { status: 'error', result: err.message, usage: null, durationMs: Date.now() - shellStart, costUsd: 0 };
    }

  // ── Parallel step — run multiple SDK queries concurrently ─────────────────
  } else if (pipelineStep.parallel && Array.isArray(pipelineStep.parallel)) {
    console.log(`  Running ${pipelineStep.parallel.length} parallel agents...`);
    const parallelStart = Date.now();
    const promises = pipelineStep.parallel.map(p => {
      const pSkills = p.skills || skills;
      const pSystemParts = [];
      for (const skill of pSkills) {
        const skillPath = join(PROJECT_ROOT, '.robin', 'skills', skill, 'SKILL.md');
        if (existsSync(skillPath)) {
          try { pSystemParts.push(`# Skill: ${skill}\n\n${readFileSync(skillPath, 'utf8')}`); } catch {}
        }
      }
      return runQueryWithRetry({
        prompt: p.prompt || prompt,
        systemPrompt: pSystemParts.join('\n\n---\n\n'),
        timeoutS: p.timeout_secs || stepConfig.timeout_secs,
        options: {
          cwd: PROJECT_ROOT,
          allowedTools: ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash', 'WebSearch', 'WebFetch'],
          permissionMode: 'dontAsk',
          maxTurns: p.max_turns || stepConfig.max_turns,
          maxBudgetUsd: p.max_budget_usd || stepConfig.max_budget_usd,
          effort: 'high',
          persistSession: false,
        },
      });
    });
    const results = await Promise.all(promises);
    const combinedResult = results.map((r, i) => {
      const agent = pipelineStep.parallel[i].agent || `agent-${i + 1}`;
      return `## ${agent}\n\n${r.result || 'No output'}`;
    }).join('\n\n---\n\n');
    const totalCost = results.reduce((sum, r) => sum + (r.costUsd || 0), 0);
    const maxDuration = Math.max(...results.map(r => r.durationMs || 0));
    const allOk = results.every(r => r.status === 'ok');
    result = {
      status: allOk ? 'ok' : 'error',
      result: combinedResult,
      usage: null,
      durationMs: maxDuration,
      costUsd: totalCost,
      numTurns: results.reduce((sum, r) => sum + (r.numTurns || 0), 0),
    };

  // ── Standard SDK query ────────────────────────────────────────────────────
  } else {
    result = await runQueryWithRetry({
      prompt,
      systemPrompt,
      timeoutS: stepConfig.timeout_secs,
      options: {
        cwd: PROJECT_ROOT,
        allowedTools: ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash', 'WebSearch', 'WebFetch'],
        permissionMode: 'dontAsk',
        maxTurns: stepConfig.max_turns,
        maxBudgetUsd: stepConfig.max_budget_usd,
        effort: 'high',
        persistSession: false,
      },
    });
  }

  // ── Post-step hook ────────────────────────────────────────────────────────
  if (result.status === 'ok' && pipelineStep.post_hook) {
    try {
      const hookCmd = pipelineStep.post_hook + ' ' + (pipelineStep.post_hook_args || []).join(' ');
      const hookResult = execSync(hookCmd, {
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
        timeout: 60000,
        env: { ...process.env, ROBIN_STEP_RESULT: JSON.stringify(result.result?.substring(0, 5000)) },
      });
      result.result += '\n\nPost-hook output: ' + hookResult.substring(0, 1000);
      console.log(`  Post-hook completed: ${pipelineStep.post_hook}`);
    } catch (err) {
      console.error(`  Post-hook failed: ${err.message}`);
      result.result += `\n\nPost-hook error: ${err.message}`;
    }
  }

  // Log result
  await mkdir(join(PROJECT_ROOT, '.robin', 'logs'), { recursive: true });
  await appendFile(
    join(PROJECT_ROOT, '.robin', 'logs', `briefs.jsonl`),
    JSON.stringify({
      timestamp: new Date().toISOString(),
      brief: briefId,
      step: currentStage,
      pipeline: pipelineSlug,
      status: result.status,
      durationMs: result.durationMs,
      costUsd: result.costUsd,
      numTurns: result.numTurns,
    }) + '\n'
  );

  // On success, advance the brief
  if (result.status === 'ok') {
    // Save result summary as artifact
    if (result.result) {
      writeFileSync(
        join(briefDir, `${currentStage}-result.md`),
        `# ${stepDef.name} Result\n\n${result.result}\n`
      );
    }

    // Advance to next step
    const stepSlugs = pipeline.steps.map(s => s.step || s);
    const currentIdx = stepSlugs.indexOf(currentStage);

    if (currentIdx >= stepSlugs.length - 1) {
      brief.stage = null;
      brief.status = 'done';
      brief.history = brief.history || [];
      brief.history.push({ action: 'completed', from: currentStage, at: new Date().toISOString() });
    } else {
      const nextStep = stepSlugs[currentIdx + 1];
      brief.history = brief.history || [];
      brief.history.push({ action: 'advanced', from: currentStage, to: nextStep, at: new Date().toISOString() });
      brief.stage = nextStep;
    }

    brief.updated = new Date().toISOString();
    writeFileSync(briefPath, yaml.dump(brief, { lineWidth: 120 }));

    console.log(`\nBrief ${briefId}: step "${currentStage}" completed ($${result.costUsd?.toFixed(4)}, ${result.numTurns || '?'} turns)`);
    if (brief.status === 'done') {
      console.log(`Brief ${briefId}: COMPLETED all pipeline steps\n`);
    } else {
      console.log(`Brief ${briefId}: advanced to "${brief.stage}"\n`);
    }
  } else {
    console.error(`\nBrief ${briefId}: step "${currentStage}" failed (${result.status})`);
    if (result.result) console.error(`  ${result.result.substring(0, 500)}`);
    console.log();
  }

  process.exit(result.status === 'ok' ? 0 : 1);
}

// ─── Brief advancement helper ───────────────────────────────────────────────

async function advanceBrief(brief, briefPath, pipeline, currentStage, briefId, result) {
  const stepSlugs = pipeline.steps.map(s => s.step || s);
  const currentIdx = stepSlugs.indexOf(currentStage);

  if (currentIdx >= stepSlugs.length - 1) {
    brief.stage = null;
    brief.status = 'done';
    brief.history = brief.history || [];
    brief.history.push({ action: 'completed', from: currentStage, at: new Date().toISOString() });
  } else {
    const nextStep = stepSlugs[currentIdx + 1];
    brief.history = brief.history || [];
    brief.history.push({ action: 'advanced', from: currentStage, to: nextStep, at: new Date().toISOString() });
    brief.stage = nextStep;
  }

  brief.updated = new Date().toISOString();
  writeFileSync(briefPath, yaml.dump(brief, { lineWidth: 120 }));
}

// ═══════════════════════════════════════════════════════════════════════════════
// JOB MODE — original job runner (unchanged logic)
// ═══════════════════════════════════════════════════════════════════════════════

async function runJobMode() {
  // ─── Load YAML job config ──────────────────────────────────────────────

  const jobConfigPath = join(PROJECT_ROOT, '.robin', 'jobs', `${jobSlug}.yml`);
  let jobConfig;

  try {
    jobConfig = yaml.load(readFileSync(jobConfigPath, 'utf8'));
  } catch (err) {
    console.error(`Failed to load job config: ${jobConfigPath}`, err.message);
    process.exit(1);
  }

  const cfg = jobConfig.config || {};
  const workDir = (cfg.work_dir || PROJECT_ROOT).replace('~', process.env.HOME);
  const workspaceId = cfg.workspace_id || jobSlug;
  const timeoutSecs = cfg.timeout_secs || 3600;
  const totalTimeoutSecs = cfg.total_timeout_secs || timeoutSecs;
  const maxTurns = cfg.max_turns || 100;
  const maxBudgetUsd = cfg.max_budget_usd || 10.0;
  const effort = cfg.effort || 'high';
  const skillFiles = cfg.skill_files || [];
  const allowedTools = cfg.allowed_tools || ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash'];
  const skipPreStash = cfg.skip_pre_stash || false;
  const slackChannel = jobConfig.slack?.channel || null;

  // ─── Load .robinrc.yml for Slack config ────────────────────────────────

  let robinConfig = {};
  const rcPath = join(PROJECT_ROOT, '.robinrc.yml');
  if (existsSync(rcPath)) {
    try {
      robinConfig = yaml.load(readFileSync(rcPath, 'utf8')) || {};
    } catch {}
  }

  const slackBotToken = robinConfig.slack?.bot_token || process.env.SLACK_BOT_TOKEN || null;

  // ─── Dry-run mode ──────────────────────────────────────────────────────

  if (dryRun) {
    console.log(`\n=== DRY RUN: ${jobSlug} ===\n`);
    console.log(`  workDir: ${workDir} — ${existsSync(workDir) ? 'EXISTS' : 'MISSING'}`);

    const promptPath = join(PROJECT_ROOT, '.robin', 'jobs', 'prompts', `${jobSlug}.md`);
    if (existsSync(promptPath)) {
      const content = readFileSync(promptPath, 'utf8');
      const firstLines = content.split('\n').slice(0, 3).join('\n');
      console.log(`  promptFile: prompts/${jobSlug}.md — EXISTS\n    ${firstLines.replace(/\n/g, '\n    ')}`);
    } else {
      console.log(`  promptFile: prompts/${jobSlug}.md — MISSING`);
    }

    console.log(`\n  Config:`);
    console.log(`    maxTurns: ${maxTurns}`);
    console.log(`    maxBudgetUsd: $${maxBudgetUsd}`);
    console.log(`    timeoutSecs: ${timeoutSecs}`);
    console.log(`    workspaceId: ${workspaceId}`);
    console.log(`    allowedTools: ${allowedTools.join(', ')}`);
    console.log(`    skillFiles: ${skillFiles.length ? skillFiles.join(', ') : '(none)'}`);
    console.log(`    slackChannel: ${slackChannel || '(none)'}`);

    // Lock check
    const lockResult = await acquireLocks(jobSlug, workspaceId, totalTimeoutSecs);
    if (lockResult.acquired) {
      console.log(`  lock: ACQUIRED (releasing immediately)`);
      await lockResult.release();
    } else {
      console.log(`  lock: BLOCKED — ${lockResult.reason}`);
    }

    // Network preflight
    try {
      await fetch('https://api.anthropic.com/', { signal: AbortSignal.timeout(10000) });
      console.log('  network: OK');
    } catch {
      console.log('  network: UNAVAILABLE');
    }

    console.log(`\n  DRY RUN COMPLETE — would run ${jobSlug} with $${maxBudgetUsd} budget, ${maxTurns} turns\n`);
    process.exit(0);
  }

  // ─── Main execution ────────────────────────────────────────────────────

  const startTime = Date.now();
  let releaseFn = null;

  // Release locks on SIGTERM/SIGINT
  for (const sig of ['SIGTERM', 'SIGINT']) {
    process.on(sig, async () => {
      console.error(`${jobSlug}: received ${sig}, releasing locks`);
      if (releaseFn) await releaseFn().catch(() => {});
      await appendLog(jobSlug, {
        status: 'killed',
        stopReason: sig.toLowerCase(),
        durationMs: Date.now() - startTime,
        costUsd: 0,
      }).catch(() => {});
      process.exit(128 + (sig === 'SIGTERM' ? 15 : 2));
    });
  }

  // Hard process timeout
  const maxSecs = totalTimeoutSecs;
  const hardTimeoutMs = (maxSecs + 120) * 1000;

  async function forceExit(reason) {
    console.error(`Hard timeout: ${jobSlug} exceeded limit (${reason}) — force exiting`);
    await updateState(jobSlug, 'error', 'hard_timeout').catch(() => {});
    await appendLog(jobSlug, {
      status: 'timeout',
      stopReason: 'hard_timeout',
      durationMs: Date.now() - startTime,
      costUsd: 0,
    }).catch(() => {});
    if (releaseFn) await releaseFn().catch(() => {});
    process.exit(2);
  }

  const hardTimeout = setTimeout(() => forceExit(`${maxSecs + 120}s setTimeout`), hardTimeoutMs);
  hardTimeout.unref();

  const wallClockCheck = setInterval(() => {
    if (Date.now() - startTime > hardTimeoutMs) {
      clearInterval(wallClockCheck);
      forceExit(`${Math.round((Date.now() - startTime) / 1000)}s wall-clock`);
    }
  }, 30000);
  wallClockCheck.unref();

  try {
    // 1. Acquire locks
    const lockResult = await acquireLocks(jobSlug, workspaceId, totalTimeoutSecs);
    if (!lockResult.acquired) {
      console.log(`Skipped: ${lockResult.reason}`);
      await appendLog(jobSlug, {
        status: 'skipped',
        reason: lockResult.reason,
        durationMs: Date.now() - startTime,
      });
      process.exit(0);
    }
    releaseFn = lockResult.release;

    // 2. Network preflight
    {
      const maxRetries = 3;
      let online = false;
      for (let i = 1; i <= maxRetries; i++) {
        try {
          await fetch('https://api.anthropic.com/', { signal: AbortSignal.timeout(10000) });
          online = true;
          break;
        } catch {
          if (i < maxRetries) await new Promise(r => setTimeout(r, 5000));
        }
      }
      if (!online) {
        console.error(`Network preflight failed after ${maxRetries} attempts — skipping`);
        await appendLog(jobSlug, {
          status: 'skipped',
          reason: 'network_unavailable',
          durationMs: Date.now() - startTime,
        });
        if (releaseFn) await releaseFn();
        process.exit(0);
      }
    }

    // 3. Pre-run cleanup
    if (!skipPreStash) {
      try { execSync('git stash', { cwd: workDir, stdio: 'pipe', timeout: 10000 }); } catch {}
    }

    // 4. Run the job
    const systemPrompt = await buildSystemPrompt(skillFiles, workDir);
    const promptPath = join(PROJECT_ROOT, '.robin', 'jobs', 'prompts', `${jobSlug}.md`);
    const prompt = await readFile(promptPath, 'utf8');

    const result = await runQueryWithRetry({
      prompt,
      systemPrompt,
      timeoutS: timeoutSecs,
      options: {
        cwd: workDir,
        allowedTools,
        permissionMode: 'dontAsk',
        ...(maxTurns ? { maxTurns } : {}),
        maxBudgetUsd,
        effort,
        persistSession: false,
      },
    });

    // 5. Classify stop reason
    const RESOURCE_EXHAUSTED_STATUSES = ['error_max_turns', 'error_max_budget_usd'];
    const isResourceExhausted = RESOURCE_EXHAUSTED_STATUSES.includes(result.status);
    const stopReason = result.status === 'ok' ? 'success'
      : result.status === 'timeout' ? 'timeout'
      : isResourceExhausted ? 'resource_exhausted'
      : 'error';

    // 6. Post to Slack
    const summary = result.result?.substring(0, 2500) || 'No output';
    const statusLabel = isResourceExhausted ? `${result.status} (needs more turns/budget)` : result.status;
    const slackMessage = result.status === 'ok'
      ? `*${jobSlug}* completed ($${result.costUsd?.toFixed(4) || '?'}, ${result.numTurns || '?'} turns, ${Math.round(result.durationMs / 1000)}s)\n\n${summary}`
      : `*${jobSlug}* ${statusLabel} ($${result.costUsd?.toFixed(4) || '?'}, ${result.numTurns || '?'} turns)\n\n${summary}`;

    const slackResult = await postToSlack(slackBotToken, slackChannel, slackMessage);
    if (!slackResult.ok && slackChannel) {
      console.error(`Slack delivery failed: ${slackResult.error}`);
    }

    // 7. Update state
    const state = await updateState(jobSlug, result.status === 'ok' ? 'ok' : 'error', stopReason);
    if (state.shouldAlert && slackChannel) {
      const alertMsg = state.consecutiveResourceExhausted >= 3
        ? `:warning: *${jobSlug}* has been resource-exhausted ${state.consecutiveResourceExhausted} times in a row.`
        : `:warning: *${jobSlug}* has failed ${state.consecutiveErrors} times in a row.`;
      await postToSlack(slackBotToken, slackChannel, alertMsg);
    }

    // 8. Log
    await appendLog(jobSlug, {
      status: result.status,
      stopReason,
      durationMs: result.durationMs,
      costUsd: result.costUsd,
      numTurns: result.numTurns,
      usage: result.usage,
      slackDelivered: slackResult.ok,
      resultPreview: result.result?.substring(0, 500),
    });

    console.log(`Job ${jobSlug} finished: ${result.status} (${Math.round(result.durationMs / 1000)}s, $${result.costUsd?.toFixed(4)})`);
    process.exit(result.status === 'ok' ? 0 : 1);

  } catch (err) {
    console.error(`Fatal error in ${jobSlug}:`, err);
    await appendLog(jobSlug, { status: 'fatal', error: err.message, durationMs: Date.now() - startTime }).catch(() => {});
    await updateState(jobSlug, 'error').catch(() => {});
    await postToSlack(slackBotToken, slackChannel, `*${jobSlug}* fatal error: ${err.message}`).catch(() => {});
    process.exit(1);
  } finally {
    if (releaseFn) await releaseFn();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

// -- Query with retry --

async function runQueryWithRetry({ prompt, systemPrompt, options, timeoutS }) {
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutS * 1000);
    const startTime = Date.now();
    let resultMessage = null;

    try {
      for await (const message of query({
        prompt,
        options: {
          ...options,
          abortController: controller,
          systemPrompt: systemPrompt
            ? { type: 'preset', preset: 'claude_code', append: systemPrompt }
            : { type: 'preset', preset: 'claude_code' },
        },
      })) {
        if (message.type === 'result') {
          resultMessage = message;
        }
      }
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) {
        return {
          status: 'timeout',
          result: `Timed out after ${timeoutS}s`,
          usage: null,
          durationMs: Date.now() - startTime,
          costUsd: 0,
        };
      }

      const elapsed = Date.now() - startTime;
      if (attempt < maxAttempts && elapsed < 15000) {
        console.error(`Attempt ${attempt} crashed in ${elapsed}ms: ${err.message} — retrying in 10s`);
        clearTimeout(timeout);
        await new Promise(r => setTimeout(r, 10000));
        continue;
      }

      return {
        status: 'error',
        result: err.message,
        usage: null,
        durationMs: Date.now() - startTime,
        costUsd: 0,
      };
    } finally {
      clearTimeout(timeout);
    }

    if (!resultMessage) {
      const elapsed = Date.now() - startTime;
      if (attempt < maxAttempts && elapsed < 15000) {
        console.error(`Attempt ${attempt}: no result message after ${elapsed}ms — retrying in 10s`);
        await new Promise(r => setTimeout(r, 10000));
        continue;
      }
      return {
        status: 'error',
        result: 'No result message received',
        usage: null,
        durationMs: Date.now() - startTime,
        costUsd: 0,
      };
    }

    const isInstantCrash = resultMessage.subtype !== 'success'
      && (resultMessage.total_cost_usd || 0) === 0
      && (resultMessage.duration_ms || 0) < 15000;

    if (attempt < maxAttempts && isInstantCrash) {
      console.error(`Attempt ${attempt}: SDK returned instant failure (${resultMessage.subtype}, ${resultMessage.duration_ms}ms) — retrying in 10s`);
      await new Promise(r => setTimeout(r, 10000));
      continue;
    }

    return {
      status: resultMessage.subtype === 'success' ? 'ok' : resultMessage.subtype,
      result: resultMessage.subtype === 'success'
        ? resultMessage.result
        : (resultMessage.errors?.join('; ') || 'Unknown error'),
      usage: resultMessage.usage,
      durationMs: resultMessage.duration_ms,
      costUsd: resultMessage.total_cost_usd,
      numTurns: resultMessage.num_turns,
    };
  }
}

// -- Lock --

const LOCK_DIR = tmpdir();

function lockPath(name) {
  return join(LOCK_DIR, `robin-job-${name}.lock`);
}

async function checkLock(name, staleAfterMs) {
  const path = lockPath(name);
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    let alive = false;
    try { process.kill(data.pid, 0); alive = true; } catch { alive = false; }
    const age = Date.now() - data.startedAt;
    return { alive, stale: age > staleAfterMs, pid: data.pid, age };
  } catch {
    return null;
  }
}

async function acquireLock(name, staleAfterMs = 7200000) {
  const path = lockPath(name);
  const existing = await checkLock(name, staleAfterMs);

  if (existing) {
    if (existing.alive && !existing.stale) return false;
    await unlink(path).catch(() => {});
  }

  const data = JSON.stringify({ pid: process.pid, startedAt: Date.now() });
  try {
    await writeFile(path, data, { flag: 'wx' });
  } catch {
    if (existing && (existing.stale || !existing.alive)) {
      await writeFile(path, data);
    } else {
      throw new Error(`Lock contention on ${name}`);
    }
  }
  return true;
}

async function releaseLock(name) {
  const path = lockPath(name);
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    if (data.pid === process.pid) await unlink(path);
  } catch {}
}

async function acquireLocks(jobName, wsId, timeoutS) {
  const staleMs = timeoutS * 2 * 1000;
  const wsLockName = `workspace-${wsId}`;

  const wsAcquired = await acquireLock(wsLockName, staleMs);
  if (!wsAcquired) {
    return { acquired: false, reason: `workspace "${wsId}" is locked by another job` };
  }

  const jobAcquired = await acquireLock(jobName, staleMs);
  if (!jobAcquired) {
    await releaseLock(wsLockName);
    return { acquired: false, reason: `job "${jobName}" is already running` };
  }

  const release = async () => {
    await releaseLock(jobName);
    await releaseLock(wsLockName);
  };

  return { acquired: true, release };
}

// -- Slack --

async function postToSlack(token, channel, text) {
  if (!token || !channel) return { ok: false, error: 'Slack not configured' };

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, text }),
      });
      const data = await response.json();
      if (data.ok) return { ok: true };
      if (attempt === 0) { await new Promise(r => setTimeout(r, 5000)); continue; }
      return { ok: false, error: data.error };
    } catch (err) {
      if (attempt === 0) { await new Promise(r => setTimeout(r, 5000)); continue; }
      return { ok: false, error: err.message };
    }
  }
}

// -- State --

const STATE_DIR = join(PROJECT_ROOT, '.robin', 'state');

async function readState(name) {
  try {
    return JSON.parse(await readFile(join(STATE_DIR, `${name}.json`), 'utf8'));
  } catch {
    return { lastRunAt: null, lastStatus: null, consecutiveErrors: 0, consecutiveResourceExhausted: 0 };
  }
}

async function updateState(name, status, stopReason = status) {
  await mkdir(STATE_DIR, { recursive: true });
  const prev = await readState(name);

  const consecutiveErrors = status === 'ok' ? 0 : (prev.consecutiveErrors || 0) + 1;
  const consecutiveResourceExhausted = stopReason === 'resource_exhausted'
    ? (prev.consecutiveResourceExhausted || 0) + 1 : 0;

  const state = {
    lastRunAt: new Date().toISOString(),
    lastStatus: status,
    lastStopReason: stopReason,
    consecutiveErrors,
    consecutiveResourceExhausted,
  };

  await writeFile(join(STATE_DIR, `${name}.json`), JSON.stringify(state, null, 2));
  return { ...state, shouldAlert: consecutiveErrors >= 3 || consecutiveResourceExhausted >= 3 };
}

// -- Logger --

const LOGS_DIR = join(PROJECT_ROOT, '.robin', 'logs');

async function appendLog(name, entry) {
  await mkdir(LOGS_DIR, { recursive: true });
  const logPath = join(LOGS_DIR, `${name}.jsonl`);
  const line = JSON.stringify({ timestamp: new Date().toISOString(), job: name, ...entry });
  await appendFile(logPath, line + '\n');
}

// -- System prompt builder --

async function buildSystemPrompt(files, baseDir) {
  const parts = [];
  if (!files?.length) return '';
  for (const file of files) {
    const fullPath = resolve(baseDir, file);
    try {
      const content = await readFile(fullPath, 'utf8');
      parts.push(`# Skill: ${file}\n\n${content}`);
    } catch (err) {
      console.error(`Warning: Could not read skill file ${fullPath}: ${err.message}`);
    }
  }
  return parts.join('\n\n---\n\n');
}
