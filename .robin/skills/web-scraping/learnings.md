# web-scraping — Learnings

Capture lessons learned from each run.

1. **Headless browser scraping takes 5-10x longer than HTTP.** Budget extra time for JavaScript-rendered sources. A 280-request run with headless Chrome can take 10+ minutes.

2. **State files are the memory between runs.** If the state file isn't read at startup and written at shutdown, the scraper will re-process everything from scratch on the next run. Always verify the state file timestamp changed after a run.

3. **"No new data" is often correct, not broken.** When the scraper has already collected everything from a source, subsequent runs naturally find zero new items. Only investigate if the source is known to have fresh data.

4. **Bot detection evolves.** Stealth browser settings that worked last month may not work today. If a source suddenly returns zero results, check whether they updated their bot detection before assuming the data is exhausted.

5. **CSV append without dedup is a data disaster.** Always read existing entries before appending. One bad run without dedup can double the dataset with duplicates.

6. **Don't trust scraped phone numbers or emails without validation.** Websites display placeholder, outdated, or formatted-for-display contact info. Validate format at minimum; verify against a second source for critical data.

7. **Rate limit headers are more reliable than documentation.** Check response headers (X-RateLimit-Remaining, Retry-After) during the run rather than relying solely on documented limits.
