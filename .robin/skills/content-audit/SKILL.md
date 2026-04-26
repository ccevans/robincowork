# Content Audit

Domain knowledge for the audit step: reviewing existing content for staleness, broken links, accuracy, and optimization opportunities.

## Before Starting

1. Read `.robin/skills/content-audit/learnings.md` for past mistakes
2. Identify the content scope (specific pages, entire blog, directory, etc.)
3. Understand the audit goals (freshness check, link validation, SEO gaps, accuracy)

## Core Methodology

### Audit Types

| Type | What it checks | Typical frequency |
|------|---------------|-------------------|
| **Freshness audit** | Content age, outdated statistics, stale references | Monthly |
| **Link audit** | Broken links, redirect chains, HTTP-to-HTTPS upgrades | Weekly |
| **Accuracy audit** | Facts, prices, contact info still correct | Quarterly |
| **SEO audit** | Meta tags, keyword coverage, schema markup, internal links | Monthly |
| **Coverage audit** | Content gaps, topics not covered, competitive gaps | Quarterly |

### Audit Workflow

1. **Inventory.** Build a list of all content to audit. For a directory: all resource files. For a blog: all published posts. Include the URL, title, last-modified date, and word count.

2. **Automated checks first.** Run programmatic checks before manual review:
   - HTTP status codes for all links
   - Meta tag presence and length
   - Schema markup validation
   - Content age (days since last update)

3. **Flag issues by severity.**
   - **Critical:** Broken links (4xx/5xx), factual errors, missing required content
   - **Warning:** Stale content (>90 days), HTTP links that should be HTTPS, thin content (<500 words)
   - **Info:** Optimization opportunities, missing optional metadata, internal link suggestions

4. **Spot-check manually.** Automated checks catch structural issues. Manual review catches content quality issues: outdated advice, wrong geographic data, generic descriptions.

5. **Prioritize fixes.** Not all issues need immediate attention. Critical issues first, warnings next, info items in the backlog.

### Link Validation

```bash
# Check a URL's status
curl -sI --max-time 5 "[URL]"
```

- **200:** Alive and well
- **301/302:** Redirect — alive, but update the URL if the redirect is permanent
- **403:** Forbidden — may need auth or the page moved behind a wall
- **404:** Dead — remove or replace
- **5xx:** Server error — may be temporary; recheck in 24 hours
- **000/timeout:** Unreachable — remove if persistent

### Content Freshness Rules

- **Market data:** Stale after 30 days
- **Business listings:** Verify quarterly (businesses close, move, change numbers)
- **Legal/regulatory content:** Review after any legislative session
- **Evergreen guides:** Review annually for outdated advice
- **Statistics with dates:** Replace when newer data is available

## Quality Checklist

- [ ] All links checked for status codes
- [ ] Stale content flagged with last-updated date
- [ ] Critical issues separated from warnings
- [ ] Recommendations are actionable (not just "fix this")
- [ ] Audit report includes the total scope (pages audited, links checked)

## Common Mistakes to Avoid

1. **Auditing without a scope.** "Audit everything" leads to incomplete work. Define exactly which pages, which checks, and what the output format is before starting.
2. **Treating all issues as equal.** A broken link on a high-traffic page is more urgent than a missing meta description on a low-traffic page. Prioritize by impact.
3. **Flagging temporary outages as broken links.** A 5xx error might be a momentary server issue. Recheck before declaring a link dead.
4. **Auditing content you can't fix.** If the audit finds issues in content owned by another team or third party, note the issue but don't add it to your fix list.
5. **Not tracking fixes.** An audit that finds 50 issues is useless if no one tracks which ones get fixed. Output a checklist, not a narrative.

## Output Format

```markdown
## Content Audit: [Scope]

### Summary
- Pages audited: {count}
- Links checked: {count}
- Critical issues: {count}
- Warnings: {count}

### Critical Issues
- [ ] {page}: {issue} — {recommended fix}

### Warnings
- [ ] {page}: {issue} — {recommended fix}

### Info / Opportunities
- {page}: {suggestion}
```
