#!/usr/bin/env node

/**
 * Robin Cowork Automation Runner
 *
 * Executes multi-step automations defined in .robin/automations/<slug>.yml.
 * Each step invokes the Claude Agent SDK query() with step-specific prompt
 * and agent config, passing context between steps.
 *
 * Usage: node .robin/automation-runner.mjs --automation <slug> [--from <step>] [--dry-run]
 */

// Prevent "nested session" error when invoked from inside Claude Code
delete process.env.CLAUDECODE;

import { query } from '@anthropic-ai/claude-agent-sdk';
import { readFile, appendFile, writeFile, mkdir, unlink } from 'fs/promises';
import { readFileSync, existsSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..');

// ─── CLI args ────────────────────────────────────────────────────────────────

const autoIdx = process.argv.indexOf('--automation');
const autoSlug = autoIdx !== -1 ? process.argv[autoIdx + 1] : null;
const fromIdx = process.argv.indexOf('--from');
const fromStep = fromIdx !== -1 ? process.argv[fromIdx + 1] : null;
const dryRun = process.argv.includes('--dry-run');

if (!autoSlug) {
  console.error('Usage: node .robin/automation-runner.mjs --automation <slug> [--from <step>] [--dry-run]');
  process.exit(1);
}

// ─── Load automation config ──────────────────────────────────────────────────

const configPath = join(PROJECT_ROOT, '.robin', 'automations', `${autoSlug}.yml`);
let autoConfig;

try {
  autoConfig = yaml.load(readFileSync(configPath, 'utf8'));
} catch (err) {
  console.error(`Failed to load automation config: ${configPath}`, err.message);
  process.exit(1);
}

const cfg = autoConfig.config || {};
const workDir = (cfg.work_dir || PROJECT_ROOT).replace('~', process.env.HOME);
const totalTimeoutSecs = cfg.total_timeout_secs || 7200;
const totalMaxBudgetUsd = cfg.max_budget_usd || 20.0;
const effort = cfg.effort || 'high';
const slackChannel = autoConfig.slack?.channel || null;

// ─── Load .robinrc.yml ──────────────────────────────────────────────────────

let robinConfig = {};
const rcPath = join(PROJECT_ROOT, '.robinrc.yml');
if (existsSync(rcPath)) {
  try { robinConfig = yaml.load(readFileSync(rcPath, 'utf8')) || {}; } catch {}
}

const slackBotToken = robinConfig.slack?.bot_token || process.env.SLACK_BOT_TOKEN || null;

// ─── Embedded helpers (lock, slack, state, logger) ───────────────────────────

const LOCK_DIR = tmpdir();

function lockPath(name) { return join(LOCK_DIR, `robin-auto-${name}.lock`); }

async function acquireLock(name, staleAfterMs = 7200000) {
  const path = lockPath(name);
  let existing = null;
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    let alive = false;
    try { process.kill(data.pid, 0); alive = true; } catch { alive = false; }
    existing = { alive, stale: (Date.now() - data.startedAt) > staleAfterMs };
  } catch {}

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

async function postToSlack(channel, text) {
  if (!slackBotToken || !channel) return { ok: false, error: 'Slack not configured' };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${slackBotToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, text }),
      });
      const data = await resp.json();
      if (data.ok) return { ok: true };
      if (attempt === 0) { await new Promise(r => setTimeout(r, 5000)); continue; }
      return { ok: false, error: data.error };
    } catch (err) {
      if (attempt === 0) { await new Promise(r => setTimeout(r, 5000)); continue; }
      return { ok: false, error: err.message };
    }
  }
}

const LOGS_DIR = join(PROJECT_ROOT, '.robin', 'logs');
const STATE_DIR = join(PROJECT_ROOT, '.robin', 'state');

async function appendLog(name, entry) {
  await mkdir(LOGS_DIR, { recursive: true });
  const logPath = join(LOGS_DIR, `${name}.jsonl`);
  await appendFile(logPath, JSON.stringify({ timestamp: new Date().toISOString(), automation: name, ...entry }) + '\n');
}

async function readState(name) {
  try { return JSON.parse(await readFile(join(STATE_DIR, `${name}.json`), 'utf8')); }
  catch { return { lastRunAt: null, lastStatus: null, consecutiveErrors: 0 }; }
}

async function updateState(name, status, extra = {}) {
  await mkdir(STATE_DIR, { recursive: true });
  const prev = await readState(name);
  const consecutiveErrors = status === 'ok' ? 0 : (prev.consecutiveErrors || 0) + 1;
  const state = { lastRunAt: new Date().toISOString(), lastStatus: status, consecutiveErrors, ...extra };
  await writeFile(join(STATE_DIR, `${name}.json`), JSON.stringify(state, null, 2));
  return { ...state, shouldAlert: consecutiveErrors >= 3 };
}

// ─── Build system prompt from skill files ────────────────────────────────────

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

// ─── Run a single step via Claude SDK ────────────────────────────────────────

async function runStep(step, context, budgetRemaining) {
  const stepTimeout = step.timeout_secs || 1800;
  const stepMaxTurns = step.max_turns || 50;
  const stepBudget = Math.min(step.max_budget_usd || 10.0, budgetRemaining);
  const stepSkillFiles = step.skill_files || [];
  const stepAllowedTools = step.allowed_tools || ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash'];

  const systemPrompt = await buildSystemPrompt(stepSkillFiles, workDir);

  // Read step prompt file if it exists, otherwise use inline prompt
  let promptText = step.prompt || `Run step: ${step.name}`;
  const promptFile = join(PROJECT_ROOT, '.robin', 'automations', 'prompts', `${autoSlug}-${step.name}.md`);
  if (existsSync(promptFile)) {
    promptText = readFileSync(promptFile, 'utf8');
  }

  // Inject context from previous steps
  if (context.length > 0) {
    const contextBlock = context.map(c =>
      `## Step "${c.step}" result (${c.status}):\n${c.result?.substring(0, 2000) || 'No output'}`
    ).join('\n\n');
    promptText = `${promptText}\n\n---\n\n# Context from previous steps:\n\n${contextBlock}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), stepTimeout * 1000);
  const startTime = Date.now();
  let resultMessage = null;

  try {
    for await (const message of query({
      prompt: promptText,
      options: {
        cwd: workDir,
        allowedTools: stepAllowedTools,
        permissionMode: 'dontAsk',
        maxTurns: stepMaxTurns,
        maxBudgetUsd: stepBudget,
        effort: step.effort || effort,
        persistSession: false,
        abortController: controller,
        systemPrompt: systemPrompt
          ? { type: 'preset', preset: 'claude_code', append: systemPrompt }
          : { type: 'preset', preset: 'claude_code' },
      },
    })) {
      if (message.type === 'result') resultMessage = message;
    }
  } catch (err) {
    if (err.name === 'AbortError' || controller.signal.aborted) {
      return {
        status: 'timeout', result: `Step timed out after ${stepTimeout}s`,
        durationMs: Date.now() - startTime, costUsd: 0,
      };
    }
    return {
      status: 'error', result: err.message,
      durationMs: Date.now() - startTime, costUsd: 0,
    };
  } finally {
    clearTimeout(timeout);
  }

  if (!resultMessage) {
    return {
      status: 'error', result: 'No result message received',
      durationMs: Date.now() - startTime, costUsd: 0,
    };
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

// ─── Determine steps to run ──────────────────────────────────────────────────

const allSteps = (autoConfig.steps || []).sort((a, b) => (a.order || 0) - (b.order || 0));
let stepsToRun = allSteps;

if (fromStep) {
  const idx = allSteps.findIndex(s => s.name === fromStep);
  if (idx === -1) {
    console.error(`Step "${fromStep}" not found. Available steps: ${allSteps.map(s => s.name).join(', ')}`);
    process.exit(1);
  }
  stepsToRun = allSteps.slice(idx);
}

// ─── Dry-run mode ────────────────────────────────────────────────────────────

if (dryRun) {
  console.log(`\n=== DRY RUN: automation ${autoSlug} ===\n`);
  console.log(`  workDir: ${workDir}`);
  console.log(`  totalTimeout: ${totalTimeoutSecs}s`);
  console.log(`  totalBudget: $${totalMaxBudgetUsd}`);
  console.log(`  steps: ${stepsToRun.length}\n`);

  for (const step of stepsToRun) {
    const promptFile = join(PROJECT_ROOT, '.robin', 'automations', 'prompts', `${autoSlug}-${step.name}.md`);
    const hasPrompt = existsSync(promptFile) || !!step.prompt;
    console.log(`  [${step.order}] ${step.name}`);
    console.log(`      timeout: ${step.timeout_secs || 1800}s, maxTurns: ${step.max_turns || 50}, onFailure: ${step.on_failure || 'stop'}`);
    console.log(`      prompt: ${hasPrompt ? 'OK' : 'MISSING'}`);
  }
  console.log(`\n  DRY RUN COMPLETE\n`);
  process.exit(0);
}

// ─── Main execution ──────────────────────────────────────────────────────────

const startTime = Date.now();
let lockReleased = false;

// Hard timeout
const hardTimeoutMs = (totalTimeoutSecs + 120) * 1000;
const hardTimeout = setTimeout(async () => {
  console.error(`Hard timeout: automation ${autoSlug} exceeded ${totalTimeoutSecs + 120}s — force exiting`);
  await updateState(autoSlug, 'error', { lastStopReason: 'hard_timeout' }).catch(() => {});
  await appendLog(autoSlug, { status: 'timeout', stopReason: 'hard_timeout', durationMs: Date.now() - startTime }).catch(() => {});
  process.exit(2);
}, hardTimeoutMs);
hardTimeout.unref();

const wallClockCheck = setInterval(() => {
  if (Date.now() - startTime > hardTimeoutMs) {
    clearInterval(wallClockCheck);
    process.exit(2);
  }
}, 30000);
wallClockCheck.unref();

// SIGTERM/SIGINT cleanup
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, async () => {
    console.error(`${autoSlug}: received ${sig}`);
    if (!lockReleased) { await releaseLock(autoSlug).catch(() => {}); lockReleased = true; }
    await appendLog(autoSlug, { status: 'killed', stopReason: sig.toLowerCase(), durationMs: Date.now() - startTime }).catch(() => {});
    process.exit(128 + (sig === 'SIGTERM' ? 15 : 2));
  });
}

try {
  // Acquire lock
  const staleMs = totalTimeoutSecs * 2 * 1000;
  const acquired = await acquireLock(autoSlug, staleMs);
  if (!acquired) {
    console.log(`Skipped: automation "${autoSlug}" is already running`);
    await appendLog(autoSlug, { status: 'skipped', reason: 'locked', durationMs: Date.now() - startTime });
    process.exit(0);
  }

  // Network preflight
  let online = false;
  for (let i = 1; i <= 3; i++) {
    try {
      await fetch('https://api.anthropic.com/', { signal: AbortSignal.timeout(10000) });
      online = true;
      break;
    } catch {
      if (i < 3) await new Promise(r => setTimeout(r, 5000));
    }
  }
  if (!online) {
    console.error('Network preflight failed — skipping');
    await appendLog(autoSlug, { status: 'skipped', reason: 'network_unavailable', durationMs: Date.now() - startTime });
    await releaseLock(autoSlug); lockReleased = true;
    process.exit(0);
  }

  // Execute steps sequentially
  const context = [];
  const stepResults = [];
  let totalCost = 0;
  let overallStatus = 'ok';

  console.log(`\nAutomation: ${autoSlug} (${stepsToRun.length} steps)\n`);

  for (const step of stepsToRun) {
    const budgetRemaining = totalMaxBudgetUsd - totalCost;
    if (budgetRemaining <= 0) {
      console.log(`  [${step.order}] ${step.name} — SKIPPED (budget exhausted)`);
      stepResults.push({ step: step.name, status: 'skipped', reason: 'budget_exhausted' });
      overallStatus = 'error';
      break;
    }

    console.log(`  [${step.order}] ${step.name} — running...`);
    const result = await runStep(step, context, budgetRemaining);

    totalCost += result.costUsd || 0;
    const stepEntry = {
      step: step.name,
      status: result.status,
      durationMs: result.durationMs,
      costUsd: result.costUsd,
      numTurns: result.numTurns,
      result: result.result?.substring(0, 500),
    };
    stepResults.push(stepEntry);
    context.push(stepEntry);

    const dur = Math.round((result.durationMs || 0) / 1000);
    const cost = result.costUsd?.toFixed(4) || '?';
    console.log(`  [${step.order}] ${step.name} — ${result.status} (${dur}s, $${cost})`);

    if (result.status !== 'ok') {
      overallStatus = 'error';

      // Handle retry
      if (step.on_failure === 'retry') {
        console.log(`  [${step.order}] ${step.name} — retrying once...`);
        const retryBudget = totalMaxBudgetUsd - totalCost;
        const retry = await runStep(step, context, retryBudget);
        totalCost += retry.costUsd || 0;
        stepResults.push({ step: `${step.name} (retry)`, status: retry.status, durationMs: retry.durationMs, costUsd: retry.costUsd });

        if (retry.status === 'ok') {
          overallStatus = 'ok';
          context[context.length - 1] = { step: step.name, status: 'ok', result: retry.result?.substring(0, 500) };
          console.log(`  [${step.order}] ${step.name} (retry) — ok`);
          continue;
        }
      }

      // Handle stop vs continue
      if (step.on_failure !== 'continue') {
        console.log(`  Stopping automation (on_failure: ${step.on_failure || 'stop'})`);
        break;
      }
    }
  }

  const totalDuration = Date.now() - startTime;

  // Post summary to Slack
  const stepSummary = stepResults.map(s =>
    `- ${s.step}: ${s.status}${s.costUsd ? ` ($${s.costUsd.toFixed(4)})` : ''}`
  ).join('\n');

  const slackMsg = `*${autoSlug}* automation ${overallStatus} ($${totalCost.toFixed(4)}, ${Math.round(totalDuration / 1000)}s)\n\n${stepSummary}`;
  const slackResult = await postToSlack(slackChannel, slackMsg);

  // Update state
  const state = await updateState(autoSlug, overallStatus, {
    lastStopReason: overallStatus === 'ok' ? 'success' : 'step_failure',
    stepsCompleted: stepResults.filter(s => s.status === 'ok').length,
    stepsTotal: stepsToRun.length,
  });

  if (state.shouldAlert && slackChannel) {
    await postToSlack(slackChannel, `:warning: *${autoSlug}* has failed ${state.consecutiveErrors} times in a row.`);
  }

  // Log aggregate results
  await appendLog(autoSlug, {
    status: overallStatus,
    durationMs: totalDuration,
    costUsd: totalCost,
    steps: stepResults,
    slackDelivered: slackResult?.ok || false,
  });

  console.log(`\nAutomation ${autoSlug} finished: ${overallStatus} (${Math.round(totalDuration / 1000)}s, $${totalCost.toFixed(4)})\n`);
  process.exit(overallStatus === 'ok' ? 0 : 1);

} catch (err) {
  console.error(`Fatal error in automation ${autoSlug}:`, err);
  await appendLog(autoSlug, { status: 'fatal', error: err.message, durationMs: Date.now() - startTime }).catch(() => {});
  await updateState(autoSlug, 'error').catch(() => {});
  await postToSlack(slackChannel, `*${autoSlug}* automation fatal error: ${err.message}`).catch(() => {});
  process.exit(1);
} finally {
  if (!lockReleased) { await releaseLock(autoSlug).catch(() => {}); }
}
