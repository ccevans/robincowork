# Robin Cowork — Your AI Marketing Team

Robin Cowork is an open-source npm CLI that turns Claude Code into a marketing automation team. It gives structure to AI-driven campaigns, content pipelines, lead generation, outreach sequences, and scheduled jobs — so your marketing runs while you sleep.

**Target audience:** People who use Claude Code and want AI agents handling marketing tasks with campaigns, scheduling, and observability instead of ad-hoc prompts.

## Quick Start

```bash
npx robincowork init                      # Generic — base skills, no domain-specific additions
npx robincowork init --stack real-estate   # Real estate content + directories + lead gen
npx robincowork init --stack saas          # SaaS content marketing + product launches
npx robincowork init --stack ecommerce     # Product marketing + ads + social
npx robincowork init --stack agency        # Multi-client marketing agency
```

This scaffolds your project with:
- `.robin/campaigns/` — campaign definitions
- `.robin/jobs/` — scheduled job configs and prompts
- `.robin/automations/` — multi-step automation pipelines
- `.robin/outreach/` — outreach sequence definitions
- `.robin/agents/` — 5 agent role definitions
- `.robin/templates/` — 4 job templates (content, leads, directory, review)
- `.robinrc.yml` — all configuration in one file
- `.claude/CLAUDE.md` — workspace instructions for Claude Code

Then start building:

```bash
robin campaign create "Q2 Content"              # Create a campaign
robin job create blog-pipeline --schedule "daily 2am"  # Create a job
robin outreach create cold-agents --type cold-email    # Create outreach
robin automation create lead-nurture --steps "scrape,enrich,draft,send"
robin job schedule blog-pipeline                # Install launchd schedule
robin dashboard                                 # See everything at a glance
```

## Core Concepts

### Campaigns
Campaigns group related work — a content push, an outreach initiative, a directory build. They track goals, link to jobs and automations, and aggregate metrics.

```bash
robin campaign create "Directory Expansion" --type directory --brand robinoffer
robin campaign list
robin campaign view CMP-001
```

### Jobs
Jobs are scheduled Claude Code tasks that run autonomously. Each job has a YAML config and a markdown prompt. Robin generates launchd plists and manages scheduling.

```bash
robin job create content-pipeline --schedule "daily 2am"
robin job create lead-scraper --schedule "4x/day"
robin job schedule content-pipeline   # Install in launchd
robin job run content-pipeline        # Run manually
robin job pause content-pipeline      # Pause scheduling
robin job resume content-pipeline     # Resume
robin job logs content-pipeline       # View recent runs
robin job list                        # See all jobs with status
```

Schedule formats: `daily 2am`, `daily 14`, `2x/day`, `4x/day`, `weekly sunday 3am`

### Automations
Automations are multi-step pipelines where each step can use a different agent. Steps run sequentially — if one fails, the pipeline stops (or retries, depending on config).

```bash
robin automation create content-review --steps "write,seo-check,edit,publish"
robin automation run content-review
robin automation list
```

### Outreach
Outreach sequences manage multi-touch messaging campaigns — cold emails, partnership pitches, social DMs. Each sequence defines steps with delays and conditions.

```bash
robin outreach create brokerage-pitch --type partnership
robin outreach send brokerage-pitch --limit 25 --dry-run
robin outreach list
```

### Agents
Agent definitions live in `.robin/agents/` as YAML files. Each agent has a role, skills, and resource limits. Jobs and automations reference agents to control behavior.

Built-in agents: `content-writer`, `lead-researcher`, `seo-reviewer`, `outreach-drafter`, `content-reviewer`

## Configuration

All configuration lives in `.robinrc.yml`:

```yaml
project: my-marketing
robin_dir: .robin
brands: [robinflow, robinoffer]
channels: [blog, email, social, directory]

slack:
  enabled: true
  bot_token: xoxb-your-token
  channels:
    content: C0123456789
    leads: C0123456789

scheduling:
  engine: launchd
  node_path: /usr/local/opt/node@22/bin/node
  off_hours: { start: 17, end: 9 }

agents:
  model: opus
  effort: high
  max_budget_usd: 10.0
  max_turns: 100
  timeout_secs: 3600
```

## Monitoring

```bash
robin status              # Health check all jobs
robin report --days 7     # Token usage and cost report
robin dashboard           # Full workspace overview
robin job logs my-job     # Recent run history
```

## Step Features

Pipeline steps support advanced execution modes beyond the default SDK query.

### Post-Step Hooks

Run a script after a step completes successfully. The step result is available as `ROBIN_STEP_RESULT` env var.

```yaml
steps:
  - step: publish
    post_hook: scripts/publish.sh
    post_hook_args: [--env, production]
```

### Shell Steps

Run shell commands directly without invoking the AI agent. Useful for git operations, file transforms, or deploys.

```yaml
steps:
  - step: shell
    type: shell
    command: git checkout -b feature/content && git add -A && git commit -m "New content"
    config:
      timeout_secs: 60
```

### Conditional Steps

Skip steps based on a preflight script exit code or a JS expression evaluated against the previous step result.

```yaml
steps:
  - step: review
    condition: "previous.status === 'ok' && !previous.result.includes('nothing_to_do')"

  - step: publish
    preflight: scripts/check-branch.sh
```

### Parallel Steps

Run multiple AI agents concurrently on the same step. Results are aggregated.

```yaml
steps:
  - step: review
    parallel:
      - agent: robin-editor
        skills: [editorial-review]
      - agent: robin-seo
        skills: [seo-audit]
      - agent: robin-reviewer
        skills: [content-writing]
```

## Stacks

Stacks are preset bundles that layer domain-specific skills, pipelines, and agents on top of the generic base during `robin init`. They replace generic skill stubs with battle-tested procedures.

```bash
robin init --stack real-estate    # Real estate content + directories + lead gen
robin init --stack saas           # SaaS content marketing + product launches
robin init --stack ecommerce      # Product marketing + ads + social
robin init --stack agency         # Multi-client marketing agency
robin init                        # Generic (no domain-specific skills)
```

### What Stacks Include

| Stack | Skills Upgraded | Extra Pipelines | Extra Templates |
|-------|----------------|-----------------|-----------------|
| **real-estate** | content-writing, research-methodology, page-building, visual-design, quality-engineering, editorial-review, seo-audit, web-scraping | guide-builder, directory-expansion, news-pipeline | guide-pipeline, directory-expansion, news-monitor |
| **saas** | content-writing, seo-audit | product-launch, feature-announcement | product-launch, feature-announcement |
| **ecommerce** | content-writing, seo-audit, visual-design | product-catalog, ad-campaign | product-catalog |
| **agency** | content-writing, editorial-review | client-onboarding | client-onboarding |
| **generic** | (base stubs) | (none) | (none) |

### Stack Structure

```
stacks/
  generic.json              Metadata only, uses base skills
  real-estate.json           Metadata + overrides
  real-estate/
    skills/
      content-writing/SKILL.md
      research-methodology/SKILL.md
      ...
    pipelines/
      guide-builder.yml
      directory-expansion.yml
      news-pipeline.yml
  saas.json
  saas/
    skills/...
    pipelines/...
  ecommerce.json
  ecommerce/
    skills/...
    pipelines/...
  agency.json
  agency/
    skills/...
    pipelines/...
```

Stacks overlay on top of the generic base — they replace the generic skill stubs with domain-specific knowledge files, add extra pipelines, and apply config overrides to `.robinrc.yml`.

## How It Works

Robin Cowork builds on the Claude Agent SDK. Each job runs as a scheduled `query()` call with:
- A markdown prompt (your instructions)
- Skill files (domain knowledge)
- Resource limits (turns, budget, timeout)
- Workspace locks (prevent conflicts)
- JSONL logging (token usage, cost, results)
- Slack notifications (success/failure alerts)

Jobs are scheduled via macOS launchd with `caffeinate` to prevent sleep interruption.

## Comparison with Bobby

| | Bobby | Robin Cowork |
|---|---|---|
| **Domain** | Software development | Marketing & content |
| **Unit of work** | Ticket (TKT-001) | Campaign (CMP-001) |
| **Pipeline** | plan → build → review → test | research → generate → review → publish |
| **Agents** | Planner, Builder, Reviewer, Tester | Writer, Researcher, Reviewer, Outreach |
| **Scheduling** | On-demand | Automated (launchd cron) |
| **Output** | Code + PRs | Content + leads + outreach |

## License

MIT
