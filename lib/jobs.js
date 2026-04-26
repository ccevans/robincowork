import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { execSync } from 'child_process';
import { robinDir, loadConfig } from './config.js';

export function jobsDir(projectRoot) {
  return join(robinDir(projectRoot), 'jobs');
}

export function createJobFile(name, opts = {}) {
  const dir = jobsDir();
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(dir, 'prompts'), { recursive: true });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const job = {
    name,
    slug,
    description: `Automated job: ${name}`,
    campaign: opts.campaign || null,
    template: opts.template || null,
    schedule: opts.schedule || 'daily 2am',
    enabled: true,
    config: {
      max_turns: 100,
      max_budget_usd: 10.0,
      timeout_secs: 3600,
      effort: 'high',
      workspace_id: slug,
      skill_files: [],
      allowed_tools: ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash', 'WebSearch', 'WebFetch'],
    },
    slack: {
      channel: null,
      notify_on: ['success', 'error'],
    },
    state: {
      last_run: null,
      last_status: null,
      consecutive_errors: 0,
    },
  };

  const configPath = join(dir, `${slug}.yml`);
  writeFileSync(configPath, yaml.dump(job, { lineWidth: 120 }));

  // Create empty prompt file
  const promptPath = join(dir, 'prompts', `${slug}.md`);
  if (!existsSync(promptPath)) {
    writeFileSync(promptPath, `# ${name}\n\nDescribe what this job should do each run.\n`);
  }

  return { slug, configPath, promptPath, job };
}

export function listAllJobs() {
  const dir = jobsDir();
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter(f => f.endsWith('.yml'))
    .map(f => {
      const content = yaml.load(readFileSync(join(dir, f), 'utf8'));
      return content;
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getJob(nameOrSlug) {
  const dir = jobsDir();
  if (!existsSync(dir)) return null;

  const slug = nameOrSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const file = readdirSync(dir).find(f => f === `${slug}.yml` || f.startsWith(slug));
  if (!file) return null;

  return yaml.load(readFileSync(join(dir, file), 'utf8'));
}

export function parseSchedule(schedule) {
  // Parse human-friendly schedules into { hours, minutes, weekdays }
  const s = schedule.toLowerCase().trim();

  // "daily 2am" → { hours: [2], minutes: [0] }
  const dailyMatch = s.match(/^daily\s+(\d{1,2})(am|pm)?$/);
  if (dailyMatch) {
    let hour = parseInt(dailyMatch[1], 10);
    if (dailyMatch[2] === 'pm' && hour < 12) hour += 12;
    if (dailyMatch[2] === 'am' && hour === 12) hour = 0;
    return { hours: [hour], minutes: [0] };
  }

  // "2x/day" or "4x/day" → evenly spaced
  const nxMatch = s.match(/^(\d+)x\/day$/);
  if (nxMatch) {
    const n = parseInt(nxMatch[1], 10);
    const gap = Math.floor(24 / n);
    const hours = Array.from({ length: n }, (_, i) => (2 + i * gap) % 24);
    return { hours, minutes: hours.map(() => 0) };
  }

  // "weekly sunday 3am"
  const weeklyMatch = s.match(/^weekly\s+(sun|mon|tue|wed|thu|fri|sat)\w*\s+(\d{1,2})(am|pm)?$/);
  if (weeklyMatch) {
    const dayMap = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
    let hour = parseInt(weeklyMatch[2], 10);
    if (weeklyMatch[3] === 'pm' && hour < 12) hour += 12;
    return { hours: [hour], minutes: [0], weekdays: [dayMap[weeklyMatch[1]]] };
  }

  // Default: daily at 2am
  return { hours: [2], minutes: [0] };
}

export function generatePlist(job, config) {
  const schedule = parseSchedule(job.schedule);
  const label = `com.robin.${job.slug}`;
  const nodePath = config.scheduling?.node_path || '/usr/local/opt/node@22/bin/node';
  const runnerPath = join(robinDir(), 'runner.mjs');
  const logDir = join(robinDir(), 'logs');
  const timeout = (job.config?.timeout_secs || 3600) + 300;

  let intervalXml;
  if (schedule.hours.length === 1 && !schedule.weekdays) {
    intervalXml = `    <dict><key>Hour</key><integer>${schedule.hours[0]}</integer><key>Minute</key><integer>${schedule.minutes[0] || 0}</integer></dict>`;
  } else {
    const dicts = schedule.hours.map((h, i) => {
      const m = schedule.minutes?.[i] || 0;
      const wd = schedule.weekdays?.[i];
      const wdXml = wd != null ? `<key>Weekday</key><integer>${wd}</integer>` : '';
      return `        <dict>${wdXml}<key>Hour</key><integer>${h}</integer><key>Minute</key><integer>${m}</integer></dict>`;
    });
    intervalXml = `    <array>\n${dicts.join('\n')}\n    </array>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>${label}</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/bin/caffeinate</string>
        <string>-s</string>
        <string>${nodePath}</string>
        <string>${runnerPath}</string>
        <string>--job</string>
        <string>${job.slug}</string>
    </array>
    <key>EnvironmentVariables</key>
    <dict>
        <key>PATH</key>
        <string>${nodePath.replace(/\/node$/, '')}:/usr/local/bin:/usr/bin:/bin</string>
        <key>HOME</key>
        <string>${process.env.HOME}</string>
    </dict>
    <key>StartCalendarInterval</key>
${intervalXml}
    <key>TimeOut</key>
    <integer>${timeout}</integer>
    <key>StandardOutPath</key>
    <string>${logDir}/${job.slug}.stdout.log</string>
    <key>StandardErrorPath</key>
    <string>${logDir}/${job.slug}.stderr.log</string>
    <key>RunAtLoad</key>
    <false/>
</dict>
</plist>`;
}

export function installPlist(job, config) {
  const plistContent = generatePlist(job, config);
  const label = `com.robin.${job.slug}`;
  const plistPath = join(process.env.HOME, 'Library', 'LaunchAgents', `${label}.plist`);

  writeFileSync(plistPath, plistContent);

  const uid = execSync('id -u', { encoding: 'utf8' }).trim();
  try { execSync(`launchctl bootout gui/${uid}/${label}`, { stdio: 'pipe' }); } catch {}
  execSync(`launchctl bootstrap gui/${uid} "${plistPath}"`, { stdio: 'pipe' });

  return { label, plistPath };
}
