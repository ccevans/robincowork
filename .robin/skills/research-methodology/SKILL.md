# Research Methodology

Domain knowledge for the research step: web research, competitor analysis, keyword discovery, and market intelligence gathering.

## Before Starting

1. Read `.robin/skills/research-methodology/learnings.md` for past mistakes
2. Read the brief or job prompt to understand the research goal
3. Identify the output format expected (topic list, content brief, data set, report)

## Core Methodology

### Research Types

| Type | Goal | Typical Sources |
|------|------|-----------------|
| **Keyword research** | Find search terms with demand + gaps | Google autocomplete, People Also Ask, competitor rankings |
| **Competitor analysis** | Map what others publish and where gaps exist | Competitor blogs, landing pages, social profiles |
| **Market intelligence** | Understand trends, pricing, seasonality | Industry publications, government data, news |
| **Topic ideation** | Generate content topics worth creating | Search trends, content gaps, seasonal relevance |
| **Local research** | Find verified local businesses, offices, resources | Official directories, bar associations, government sites, Google Maps |

### Research Workflow

1. **Define the question.** Every research task starts with a specific question, not a vague topic. "What content gaps exist for [topic] in [market]?" is actionable. "Research [topic]" is not.

2. **Search broadly first, then narrow.** Start with 3-5 broad searches to map the landscape. Then drill into specific angles based on what you find.

3. **Triangulate every claim.** Never rely on a single source for facts, prices, statistics, or contact information. Cross-reference with at least 2 sources before recording.

4. **Verify before recording.** For business listings: confirm the business exists via its own website, a directory listing, or Google Maps. For statistics: find the primary source, not a blog citing another blog.

5. **Record provenance.** Every data point should note where it came from and when it was found. This enables future verification and refresh cycles.

### Search Strategies

**For keyword research:**
- Search the primary topic and note Google's autocomplete suggestions
- Check "People Also Ask" boxes — these are real user questions
- Search competitor URLs with `site:competitor.com [topic]` to see their coverage
- Look for long-tail variations: "how much does [X] cost in [city]" beats "[X] cost"

**For competitor content analysis:**
- Identify the top 3-5 competitors for your topic
- Catalog their content: what topics, what formats, how deep, how recent
- Find gaps: topics they don't cover, outdated content, weak coverage
- Note their content structure: headers, word count, media, CTAs

**For local business research:**
- Use official directories first (state bar, medical board, chamber of commerce)
- Cross-reference with Google Maps for address and phone verification
- Check the business's own website for current information
- Verify phone area codes match the geographic region

**For market data:**
- Prefer government and institutional sources (census, BLS, HUD, state agencies)
- Check publication dates — market data older than 12 months may be stale
- Note the geographic scope (national vs. state vs. metro vs. city)

### Budget and Limits

- **Max 5 web searches per sub-topic.** If you can't find it in 5 searches, it may not exist online. Note the gap and move on.
- **Max 15 total research turns per task.** Research can expand infinitely — set a hard stop and deliver what you have.
- **Prefer depth over breadth.** 5 well-verified data points beat 20 unverified ones.

## Quality Checklist

- [ ] Every fact is sourced (URL or publication name + date)
- [ ] No single-source claims for critical data points
- [ ] Phone numbers and addresses verified against the business's own website
- [ ] Statistics include the date range and geographic scope
- [ ] Gaps are explicitly noted ("could not verify X" rather than omitting silently)
- [ ] Output matches the format requested in the brief

## Common Mistakes to Avoid

1. **Copying data from one research task to another.** Each task requires fresh research. Reusing old data introduces staleness and cross-contamination.
2. **Trusting aggregator sites over primary sources.** A blog citing a statistic is not the source. Find the original study, report, or dataset.
3. **Spending too long on a single sub-topic.** If 5 searches yield nothing, mark it as a gap and move on. Don't burn the entire budget on one question.
4. **Mixing geographic regions.** When researching local data, ensure every data point is from the correct city/state/region. Area codes, government offices, and business listings must match.
5. **Presenting unverified data as verified.** If you couldn't confirm something, say so. "Unverified" is honest. Silence is misleading.

## Output Format

Research output should be structured as:

```markdown
## Research: [Topic]

### Key Findings
- Finding 1 (source: [URL], verified: [date])
- Finding 2 (source: [URL], verified: [date])

### Data Gaps
- Could not verify: [item]
- No data found for: [item]

### Recommendations
- [Actionable next step based on findings]
```
