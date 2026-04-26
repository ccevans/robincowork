# Analytics

Domain knowledge for the measure step: pulling analytics data, comparing results to goals, generating insights, and feeding learnings back into the pipeline.

## Before Starting

1. Read `.robin/skills/analytics/learnings.md` for past mistakes
2. Identify the analytics sources (Google Analytics, Search Console, email platform, social platforms)
3. Know the campaign goals and KPIs
4. Understand the measurement time frame (weekly, monthly, campaign-level)

## Core Methodology

### Analytics Workflow

#### 1. Define What to Measure

Every campaign should have clear, measurable goals before it starts:

| Channel | Primary Metric | Secondary Metrics |
|---------|---------------|-------------------|
| Blog/SEO | Organic traffic, keyword rankings | Time on page, bounce rate, scroll depth |
| Email | Open rate, click-through rate | Conversion rate, unsubscribe rate |
| Social | Engagement rate, reach | Click-throughs, follower growth |
| Ads | Cost per lead, conversion rate | CTR, impression share, quality score |
| Directory/content pages | Page views, time on page | Referral sources, exit rate |

#### 2. Pull the Data

Collect metrics from each source for the measurement period:
- **Web analytics:** Sessions, page views, organic traffic, referral sources, conversion events
- **Search Console:** Impressions, clicks, CTR, average position by query and page
- **Email platform:** Sends, opens, clicks, bounces, unsubscribes per campaign
- **Social platforms:** Impressions, engagements, clicks, follower changes per post
- **Ad platforms:** Spend, impressions, clicks, conversions, cost-per per campaign

#### 3. Compare to Goals

For each KPI:
- What was the target?
- What was the actual result?
- Is performance trending up, down, or flat?
- How does this period compare to the previous period?

Use simple formulas:
- **Change:** `(current - previous) / previous * 100`
- **Conversion rate:** `conversions / sessions * 100`
- **Cost per lead:** `spend / conversions`
- **Engagement rate:** `engagements / impressions * 100`

#### 4. Generate Insights

Don't just report numbers — explain what they mean:

**Good insight:** "Blog traffic increased 18% MoM, driven primarily by the new [topic] guide which ranked #3 for [keyword] within 2 weeks of publishing."

**Bad insight:** "Blog traffic went up." (no context, no cause, no action)

For every metric, answer:
- **What happened?** (the number)
- **Why did it happen?** (the cause)
- **What should we do about it?** (the action)

#### 5. Feed Learnings Back

Analytics should drive future decisions:
- **Content that performed well:** Create more on similar topics
- **Content that underperformed:** Analyze why (wrong keyword? poor distribution? weak content?)
- **Email sequences:** Adjust timing, copy, or targeting based on engagement data
- **Social posts:** Double down on high-engagement formats and topics
- **Ads:** Reallocate budget from low-performing campaigns to high-performing ones

### Reporting Templates

**Weekly Report:**
- Top 5 metrics vs. goal
- Notable wins (biggest improvements)
- Red flags (declines or misses)
- Actions for next week

**Monthly Report:**
- Full KPI dashboard with MoM trends
- Content performance ranking
- Channel comparison
- Budget utilization
- Recommendations for next month

**Campaign Report:**
- Campaign goal vs. actual
- Per-channel breakdown
- Cost analysis
- Key learnings
- Recommendations for future campaigns

## Quality Checklist

- [ ] All relevant data sources queried
- [ ] Metrics compared to goals (not just reported in isolation)
- [ ] Period-over-period comparisons included
- [ ] Insights explain why, not just what
- [ ] Actionable recommendations provided
- [ ] Data visualized where helpful (charts for trends, tables for comparisons)

## Common Mistakes to Avoid

1. **Reporting numbers without context.** "500 page views" means nothing without knowing the goal, the previous period, and the trend. Always provide comparison points.
2. **Confusing correlation with causation.** Traffic increased the same week you published a new post — but maybe it was a seasonal trend. Investigate before claiming credit.
3. **Measuring vanity metrics.** Follower count, total page views, and email list size feel good but don't drive business results. Focus on conversion metrics: leads generated, revenue attributed, pipeline created.
4. **Not reporting negative results.** A campaign that underperformed is valuable data. Report it honestly and analyze why. Hiding failures prevents learning.
5. **Analysis paralysis.** You don't need 50 metrics. Pick 3-5 KPIs per channel and track those consistently. Deep dives on specific questions when needed.

## Output Format

```markdown
## Analytics Report: [Period]

### Summary
- Overall: ON TRACK / AHEAD / BEHIND goal
- Key wins: {1-2 highlights}
- Key concerns: {1-2 areas needing attention}

### KPI Dashboard
| Metric | Goal | Actual | vs. Previous | Trend |
|--------|------|--------|-------------|-------|
| Organic traffic | 10,000 | 11,200 | +18% | Up |

### Insights
1. {What happened, why, and what to do about it}

### Recommendations
1. {Specific, actionable recommendation based on data}
```
