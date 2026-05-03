# Market Reports

Domain knowledge for creating monthly and quarterly real estate market reports — data gathering, trend analysis, narrative writing, and visualization recommendations.

## Before Starting

1. Read `.robin/skills/market-reports/learnings.md` for past mistakes
2. Identify the geographic scope: national, state, metro, county, or city level
3. Determine the report period: monthly, quarterly, or year-over-year
4. Check which data sources are available and current

## Core Methodology

### Data Sources (by priority)

| Source | Data Available | Update Frequency | Reliability |
|--------|---------------|-------------------|-------------|
| MLS/Redfin Data Center | Active listings, sold prices, days on market, inventory | Monthly | High |
| Zillow Research | ZHVI, rental indices, inventory, market temperature | Monthly | High |
| FRED (Federal Reserve) | Mortgage rates, housing starts, permits, CPI | Weekly-Monthly | Very High |
| Census/ACS | Population, income, household composition | Annual | Very High |
| Realtor.com Research | Listing prices, inventory, hotness index | Monthly | High |
| Local MLS boards | Hyper-local data, agent-specific | Monthly | High (but access varies) |

### Report Structure

#### Monthly Market Snapshot (800-1,200 words)
1. **Executive Summary** (100 words) — 3 bullet takeaways, trend direction arrows
2. **Key Metrics Table** — median price, % change YoY, active inventory, DOM, months of supply, new listings
3. **Price Trends** (200 words) — median and average price movement, segment breakdown (starter, mid, luxury)
4. **Inventory Analysis** (200 words) — supply levels, new listing pace, absorption rate
5. **Market Temperature** — buyer's market (<4 months supply), balanced (4-6), seller's market (>6)
6. **Mortgage Rate Context** (100 words) — current rates, buying power impact, rate lock recommendations
7. **Forward Outlook** (150 words) — leading indicators, seasonal expectations, risks and opportunities

#### Quarterly Deep Dive (2,000-3,000 words)
- Everything in monthly, plus:
- Neighborhood/ZIP-level breakdown (top 5 gainers, top 5 decliners)
- New construction pipeline and permits data
- Rental market comparison (rent vs. buy analysis)
- Economic drivers: employment, population growth, major employers
- Year-over-year trend charts (price, inventory, DOM)
- Forecast with confidence ranges

### Trend Analysis Rules

- **Always use year-over-year comparisons** for price trends. Month-over-month is too noisy and misleading due to seasonality.
- **Contextualize numbers.** "Median price rose 4.2%" means nothing without "compared to the national average of 2.1%" or "following three months of decline."
- **Distinguish median from average.** Median resists outlier distortion. Average captures luxury segment impact. Report both when they diverge significantly.
- **Months of supply is the single most important indicator.** It captures the balance between demand (absorption) and supply (inventory) in one number.
- **Seasonal adjustment matters.** January sales are always lower than June. Compare January to January, not January to December.

### Visualization Recommendations

For each report, suggest these chart types:
- **Line chart:** Price trends over 12-24 months (median price, with YoY % change on secondary axis)
- **Bar chart:** Monthly inventory levels (active vs. new listings)
- **Gauge/meter:** Market temperature (buyer's < balanced < seller's)
- **Table:** Key metrics with direction arrows and color coding
- **Map:** If multi-area, a choropleth or dot map showing price or inventory by zone

### Writing the Narrative

- Lead with the most significant change — "Inventory hit a 3-year high" is a story. "Prices were stable" is not.
- Translate numbers into buyer/seller impact: "A 5.2-month supply means buyers have negotiating leverage for the first time since 2020."
- Avoid predictions without evidence. "Prices may soften" requires a leading indicator (rising inventory, declining pending sales, rate increases).
- Attribute data to its source in every paragraph. "According to Redfin data as of March 2025..."

## Quality Checklist

- [ ] All data points sourced with publication date
- [ ] Year-over-year comparisons used (not month-over-month for price)
- [ ] Months of supply calculated and interpreted
- [ ] Seasonal context provided for monthly data
- [ ] Forward outlook supported by leading indicators
- [ ] No unsupported predictions or speculation
- [ ] Visualization suggestions included for key metrics
- [ ] Geographic scope consistent throughout (no mixing metro and city data)

## Common Mistakes to Avoid

1. **Using month-over-month price changes as trend signals.** Real estate is seasonal. A 2% drop from July to August is normal, not a crash. Always use YoY.
2. **Reporting average price without median.** In markets with luxury outliers, average price overstates the typical transaction. Lead with median.
3. **Confusing list price with sold price.** List prices reflect seller optimism. Sold prices reflect reality. Report sold prices for trend analysis.
4. **Ignoring the denominator.** "Sales dropped 15%" could mean 100 fewer sales in a 10,000-sale market (noise) or 50 fewer in a 300-sale market (significant). Include volume.
5. **Presenting national data for local markets.** National trends can diverge dramatically from local reality. Always lead with local data and use national as context.
