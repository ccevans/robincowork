# data-enrichment — Learnings

Capture lessons learned from each run.

1. **Area codes are the cheapest validation.** Before doing expensive web lookups, check that phone area codes match the expected region. Wrong area codes usually mean the entire record is from the wrong geography.

2. **HTTPS upgrades catch stale URLs.** Many old URLs use HTTP but the site now supports HTTPS. Testing `https://` first often reveals the site is alive when the `http://` version redirects or times out.

3. **Generic descriptions waste downstream effort.** If you enrich a record with "provides professional services in the area," every downstream step (writing, review, QE) will flag it and someone will have to re-research. Invest the time upfront to write a specific description.

4. **Government websites reorganize quarterly.** County and city government URLs are the most fragile data. Store the search path alongside the URL so it can be re-found when the URL breaks.

5. **Merge conflicts should block, not auto-resolve.** When enrichment data contradicts scraped data (different phone number, different address), flag it for human review. Auto-resolving in favor of either source introduces errors.

6. **Batch lookups save 60-80% of API calls.** Instead of searching for each record individually, group records by city or category and do one search per group. Most results will cover multiple records.

7. **Null is better than wrong.** An empty field signals "we don't know yet." A wrong value signals "we verified this" when we didn't. Downstream consumers trust filled fields — don't betray that trust with guesses.
