import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'fs';
import { join, basename } from 'path';
import yaml from 'js-yaml';
import { findProjectRoot } from '../lib/config.js';

/**
 * Parse a launchd plist XML to extract schedule info.
 * Returns a human-friendly schedule string like "daily 2am" or "weekly monday 12pm".
 */
function parseScheduleFromPlist(plistPath) {
  if (!existsSync(plistPath)) return null;

  try {
    const content = readFileSync(plistPath, 'utf8');

    // Extract Hour
    const hourMatch = content.match(/<key>Hour<\/key>\s*<integer>(\d+)<\/integer>/);
    const minuteMatch = content.match(/<key>Minute<\/key>\s*<integer>(\d+)<\/integer>/);
    const weekdayMatch = content.match(/<key>Weekday<\/key>\s*<integer>(\d+)<\/integer>/);

    const hour = hourMatch ? parseInt(hourMatch[1], 10) : null;
    const minute = minuteMatch ? parseInt(minuteMatch[1], 10) : 0;

    if (hour === null) return null;

    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const ampm = hour >= 12 ? 'pm' : 'am';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    const timeStr = minute > 0 ? `${displayHour}:${String(minute).padStart(2, '0')}${ampm}` : `${displayHour}${ampm}`;

    if (weekdayMatch) {
      const weekday = parseInt(weekdayMatch[1], 10);
      return `weekly ${dayNames[weekday]} ${timeStr}`;
    }

    return `daily ${timeStr}`;
  } catch {
    return null;
  }
}

/**
 * Import jobs from ~/.claude/jobs/ into Robin format.
 */
export async function importJobs(opts) {
  const sourcePath = (opts.source || '~/.claude/jobs').replace('~', process.env.HOME);
  const jobsSourceDir = join(sourcePath, 'jobs');
  const promptsSourceDir = join(sourcePath, 'prompts');
  const plistDir = join(process.env.HOME, 'Library', 'LaunchAgents');

  if (!existsSync(jobsSourceDir)) {
    console.log(`\n  Source directory not found: ${jobsSourceDir}\n`);
    return;
  }

  const root = findProjectRoot() || process.cwd();
  const robinJobsDir = join(root, '.robin', 'jobs');
  const robinPromptsDir = join(root, '.robin', 'jobs', 'prompts');
  mkdirSync(robinJobsDir, { recursive: true });
  mkdirSync(robinPromptsDir, { recursive: true });

  const jobFiles = readdirSync(jobsSourceDir).filter(f => f.endsWith('.mjs'));

  if (jobFiles.length === 0) {
    console.log(`\n  No job configs found in ${jobsSourceDir}\n`);
    return;
  }

  console.log(`\n  Importing ${jobFiles.length} jobs from ${sourcePath}\n`);

  const imported = [];
  const skipped = [];
  const errors = [];

  for (const file of jobFiles) {
    const slug = basename(file, '.mjs');

    try {
      // Dynamically import the .mjs config
      const mod = await import(join(jobsSourceDir, file));
      const config = mod.default;

      // Skip multi-phase jobs with custom run() — they need manual migration
      if (typeof config.run === 'function') {
        skipped.push({ slug, reason: 'has custom run() function — needs manual migration' });
        continue;
      }

      // Try to find the schedule from launchd plist
      const plistPath = join(plistDir, `com.claude.${slug}.plist`);
      const schedule = parseScheduleFromPlist(plistPath) || 'daily 2am';

      // Build Robin YAML config
      const robinJob = {
        name: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        slug,
        description: `Imported from ~/.claude/jobs/jobs/${file}`,
        campaign: null,
        template: null,
        schedule,
        enabled: true,
        config: {
          max_turns: config.maxTurns || 100,
          max_budget_usd: config.maxBudgetUsd || 10.0,
          timeout_secs: config.timeoutSecs || 3600,
          total_timeout_secs: config.totalTimeoutSecs || config.timeoutSecs || 3600,
          effort: config.effort || 'high',
          workspace_id: config.workspaceId || slug,
          work_dir: config.workDir || null,
          skill_files: config.skillFiles || [],
          allowed_tools: config.allowedTools || ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash'],
          skip_pre_stash: config.skipPreStash || false,
        },
        slack: {
          channel: config.slackChannel || null,
          notify_on: ['success', 'error'],
        },
      };

      // Write YAML config
      const destConfigPath = join(robinJobsDir, `${slug}.yml`);
      writeFileSync(destConfigPath, yaml.dump(robinJob, { lineWidth: 120 }));

      // Copy prompt file if it exists
      let promptCopied = false;
      if (config.promptFile) {
        const promptSrc = join(sourcePath, config.promptFile);
        const promptDest = join(robinPromptsDir, `${slug}.md`);
        if (existsSync(promptSrc)) {
          copyFileSync(promptSrc, promptDest);
          promptCopied = true;
        }
      }

      imported.push({ slug, schedule, promptCopied });
    } catch (err) {
      errors.push({ slug, error: err.message });
    }
  }

  // Print summary
  console.log('  ' + '─'.repeat(70));
  console.log('  Slug                              Schedule              Prompt');
  console.log('  ' + '─'.repeat(70));

  for (const job of imported) {
    const promptStatus = job.promptCopied ? 'copied' : 'missing';
    console.log(`  ${job.slug.padEnd(35)} ${job.schedule.padEnd(21)} ${promptStatus}`);
  }

  if (skipped.length > 0) {
    console.log(`\n  Skipped (${skipped.length}):`);
    for (const s of skipped) {
      console.log(`    ${s.slug} — ${s.reason}`);
    }
  }

  if (errors.length > 0) {
    console.log(`\n  Errors (${errors.length}):`);
    for (const e of errors) {
      console.log(`    ${e.slug} — ${e.error}`);
    }
  }

  console.log(`\n  Summary: ${imported.length} imported, ${skipped.length} skipped, ${errors.length} errors`);
  console.log(`  Config files: ${join(robinJobsDir, '*.yml')}`);
  console.log(`  Prompt files: ${join(robinPromptsDir, '*.md')}\n`);
}
