import { readdirSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { findProjectRoot } from '../lib/config.js';

export async function report(opts) {
  const root = findProjectRoot();
  if (!root) {
    console.log('\n  No Robin workspace found. Run `robin init` first.\n');
    return;
  }

  const logsDir = join(root, '.robin', 'logs');
  if (!existsSync(logsDir)) {
    console.log('\n  No logs found yet.\n');
    return;
  }

  const days = parseInt(opts.days, 10) || 7;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

  const files = readdirSync(logsDir).filter(f => f.endsWith('.jsonl'));
  const rows = [];

  for (const file of files) {
    const job = file.replace('.jsonl', '');
    const lines = readFileSync(join(logsDir, file), 'utf8').trim().split('\n').filter(Boolean);

    let runs = 0, okRuns = 0, totalCost = 0, totalTokens = 0;
    for (const line of lines) {
      try {
        const entry = JSON.parse(line);
        if (new Date(entry.timestamp).getTime() < cutoff) continue;
        runs++;
        if (entry.status === 'ok') okRuns++;
        totalCost += entry.costUsd || 0;
        if (entry.usage) {
          totalTokens += (entry.usage.input_tokens || 0)
            + (entry.usage.output_tokens || 0)
            + (entry.usage.cache_creation_input_tokens || 0)
            + (entry.usage.cache_read_input_tokens || 0);
        }
      } catch {}
    }

    if (runs > 0) {
      rows.push({ job, runs, okRuns, totalCost, totalTokens });
    }
  }

  rows.sort((a, b) => b.totalCost - a.totalCost);

  if (opts.json) {
    console.log(JSON.stringify({ windowDays: days, jobs: rows }, null, 2));
    return;
  }

  const fmtTokens = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(0) + 'K' : String(n);

  console.log(`\n  Robin Cowork — Usage Report (last ${days} days)\n`);
  console.log('  Job                          Runs     Success    Tokens       Cost');
  console.log('  ' + '─'.repeat(70));

  let grandCost = 0, grandTokens = 0, grandRuns = 0;
  for (const r of rows) {
    console.log(
      `  ${r.job.padEnd(30)} ${String(r.okRuns + '/' + r.runs).padEnd(9)} ${((r.okRuns / r.runs * 100) | 0 + '%').padEnd(10)} ${fmtTokens(r.totalTokens).padEnd(12)} $${r.totalCost.toFixed(2)}`
    );
    grandCost += r.totalCost;
    grandTokens += r.totalTokens;
    grandRuns += r.runs;
  }

  console.log('  ' + '─'.repeat(70));
  console.log(`  ${'TOTAL'.padEnd(30)} ${grandRuns.toString().padEnd(9)} ${''.padEnd(10)} ${fmtTokens(grandTokens).padEnd(12)} $${grandCost.toFixed(2)}`);
  console.log();
}
