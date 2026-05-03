# Robin Cowork — Your AI Marketing Team

[![npm version](https://img.shields.io/npm/v/robincowork.svg)](https://www.npmjs.com/package/robincowork)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

Robin Cowork is an open-source npm CLI that turns Claude Code into a marketing automation team. It gives structure to AI-driven campaigns, content pipelines, lead generation, outreach sequences, and scheduled jobs — so your marketing runs while you sleep.

**Target audience:** People who use Claude Code and want AI agents handling marketing tasks with campaigns, scheduling, and observability instead of ad-hoc prompts.

## Install

```bash
npm install -g robincowork
```

Or use directly with npx:

```bash
npx robincowork init
```

## Quick Start

```bash
npx robincowork init                      # Generic — base skills, no domain-specific additions
npx robincowork init --stack real-estate   # Real estate content + directories + lead gen
npx robincowork init --stack saas          # SaaS content marketing + product launches
npx robincowork init --stack ecommerce     # Product marketing + ads + social
npx robincowork init --stack agency        # Multi-client marketing agency
```

This scaffolds your project with:
- `.robin/pipelines/` — 7+ pipeline definitions
- `.robin/agents/` — 12 agent personas with detailed instructions
- `.robin/skills/` — 17 skill knowledge files (upgraded by your stack)
- `.robin/channels/` — 4 channel adapters
- `.robin/templates/` — pipeline and job presets
- `.robinrc.yml` — all configuration in one file
- `.claude/CLAUDE.md` — workspace instructions for Claude Code

Then start building:

```bash
robin pipeline create my-pipeline --steps "research,write,review,publish"
robin brief create "Q2 Blog Series" --pipeline blog-content
robin brief list --board
robin brief run BRF-001
robin brief advance BRF-001
robin campaign create "Directory Expansion" --type directory
robin job create blog-pipeline --schedule "daily 2am"
robin job schedule blog-pipeline
robin dashboard
```

## Core Concepts

### Steps — Atomic Building Blocks

Steps are the smallest unit of work. Each step has an agent, skills, and resource limits. Robin ships with 18 steps across 5 categories:

| Category | Steps |
|----------|-------|
| **Research** | `research`, `scrape`, `enrich`, `audit` |
| **Create** | `write`, `design`, `build`, `draft`, `rewrite` |
| **Review** | `review`, `seo-review`, `qe`, `compliance` |
| **Distribute** | `publish`, `send`, `schedule`, `measure` |
| **Utility** | `shell` |

```bash
robin steps                    # List all steps
robin steps --category review  # Filter by category
```

### Pipelines — Composable Workflows

Pipelines chain steps together in order. Create custom pipelines from any combination of steps.

```bash
robin pipeline create my-flow --steps "research,write,seo-review,publish"
robin pipeline list
robin pipeline view blog-content
```

### Briefs — Units of Work

Briefs are individual tasks that flow through pipelines. They track progress, hold artifacts, and record history.

```bash
robin brief create "Write a Guide" --pipeline blog-content --brand robinflow
robin brief list --board          # Kanban board view
robin brief run BRF-001           # Execute current step
robin brief advance BRF-001       # Move to next step
robin brief view BRF-001          # See details and history
```

### Campaigns — Groups of Related Briefs

```bash
robin campaign create "Q2 Content Push" --type content --brand robinoffer
robin campaign list
robin campaign view CMP-001
```

### Jobs — Scheduled Autonomous Work

Jobs run Claude Code tasks on a schedule via macOS launchd with `caffeinate` to prevent sleep interruption.

```bash
robin job create content-pipeline --schedule "daily 2am"
robin job schedule content-pipeline   # Install in launchd
robin job run content-pipeline        # Run manually
robin job pause content-pipeline
robin job resume content-pipeline
robin job logs content-pipeline
robin job list
```

Schedule formats: `daily 2am`, `daily 14`, `2x/day`, `4x/day`, `weekly sunday 3am`

### Agents — AI Personas

Robin ships with 12 agent personas, each with a detailed markdown definition covering role, instructions, safety rules, and completion criteria:

| Agent | Role |
|-------|------|
| `robin-researcher` | Web research, competitor analysis, data gathering |
| `robin-writer` | Content creation across formats |
| `robin-designer` | Visual assets, infographics, OG images |
| `robin-builder` | Structured page building (directories, resource pages) |
| `robin-editor` | Editorial review, accuracy, tone, brand voice |
| `robin-seo` | SEO audit, meta tags, schema, internal linking |
| `robin-qe` | Data quality validation, uniqueness checks |
| `robin-publisher` | Deploy content, create PRs, publish |
| `robin-outreach` | Personalize messages, draft emails/DMs |
| `robin-scraper` | Web scraping, lead enrichment |
| `robin-auditor` | Audit content for staleness and gaps |
| `robin-analyst` | Pull analytics, measure performance |

## Stacks

Stacks are preset bundles that layer domain-specific skills, pipelines, and agents on top of the generic base during `robin init`. They replace generic skill stubs with battle-tested procedures.

| Stack | Skills Upgraded | Extra Pipelines | Description |
|-------|----------------|-----------------|-------------|
| **real-estate** | 12 skills | guide-builder, directory-expansion, news-pipeline, listing-launch, market-report | Real estate content, directories, lead gen, listing marketing, market reports |
| **saas** | 2 skills | product-launch, feature-announcement | SaaS content marketing + product launches |
| **ecommerce** | 3 skills | product-catalog, ad-campaign | Product marketing + ads + social |
| **agency** | 2 skills | client-onboarding | Multi-client marketing agency |
| **generic** | (base stubs) | (none) | Starting point for any industry |

### Real Estate Stack Skills

The real-estate stack includes specialized skills for:
- **listing-marketing** — property descriptions, virtual tour scripts, MLS optimization, open house promos
- **market-reports** — monthly/quarterly data reports, trend analysis, visualization recommendations
- **investor-content** — ROI calculators, rental yield guides, cap rate analysis, investment comparisons
- **agent-recruiting** — recruiting content, commission comparisons, brokerage value propositions

## Step Features

Pipeline steps support advanced execution modes beyond the default agent query.

### Post-Step Hooks

Run a script after a step completes:

```yaml
steps:
  - step: publish
    post_hook: scripts/publish.sh
    post_hook_args: [--env, production]
```

### Shell Steps

Run shell commands directly without an AI agent:

```yaml
steps:
  - step: deploy
    type: shell
    command: git checkout -b feature/content && git add -A && git commit -m "New content"
```

### Conditional Steps

Skip steps based on a preflight script or expression:

```yaml
steps:
  - step: review
    condition: "previous.status === 'ok'"
  - step: publish
    preflight: scripts/check-branch.sh
```

### Parallel Steps

Run multiple agents concurrently on the same step:

```yaml
steps:
  - step: review
    parallel:
      - agent: robin-editor
        skills: [editorial-review]
      - agent: robin-seo
        skills: [seo-audit]
```

## Creating Custom Steps

Steps are defined in `lib/steps.js`. To add a custom step:

1. Add it to the `STEPS` object with `name`, `description`, `agent`, `skills`, `category`, and `default_config`
2. Create a corresponding skill in `.robin/skills/<skill-name>/SKILL.md` with domain knowledge
3. Use it in pipelines: `robin pipeline create my-flow --steps "research,my-custom-step,publish"`

```js
'my-step': {
  name: 'My Step',
  description: 'What this step does',
  agent: 'robin-my-agent',
  skills: ['my-skill'],
  category: 'create',
  default_config: { max_turns: 50, timeout_secs: 1800, max_budget_usd: 5.0 },
},
```

## Creating Custom Skills

Skills are markdown knowledge files that agents read before executing. They live in `.robin/skills/<name>/SKILL.md`.

A good skill file includes:
- **Before Starting** — prerequisites and checks
- **Core Methodology** — step-by-step procedures
- **Quality Checklist** — what "done" looks like
- **Common Mistakes to Avoid** — patterns to watch for
- **Output Format** — expected deliverable structure

Example:

```markdown
# My Custom Skill

Domain knowledge for [what this skill covers].

## Before Starting
1. Read `.robin/skills/my-skill/learnings.md`
2. [Other prerequisites]

## Core Methodology
[Detailed procedures]

## Quality Checklist
- [ ] [Requirement 1]
- [ ] [Requirement 2]

## Common Mistakes to Avoid
1. [Pattern to avoid]
```

Skills also have a `learnings.md` companion file where agents record lessons from each run, creating a feedback loop that improves over time.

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

## How It Works

Robin Cowork builds on the Claude Agent SDK. Each job runs as a scheduled `query()` call with:
- A markdown prompt (your instructions)
- Skill files (domain knowledge)
- Resource limits (turns, budget, timeout)
- Workspace locks (prevent conflicts)
- JSONL logging (token usage, cost, results)
- Slack notifications (success/failure alerts)

Agent definitions are EJS templates rendered at init time with your project context (brands, channels, paths). This means agents know about YOUR project structure from the start.

## License

MIT
