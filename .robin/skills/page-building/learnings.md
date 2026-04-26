# page-building — Learnings

Capture lessons learned from each run.

1. **Hyphens in JavaScript identifiers cause silent failures.** `winston-salemLocations` is parsed as `winston` minus `salemLocations`. Always use camelCase: `winstonSalemLocations`. This bug doesn't throw a syntax error — it evaluates to NaN.

2. **Non-canonical topic slugs silently fail.** Using `"hoa-issues"` instead of `"hoa-liens"` means the curated content never renders — the lookup key doesn't match. Always verify slugs against the project's canonical list.

3. **Alphabetical order in index files prevents merge conflicts.** When multiple pages are added in the same batch, alphabetical ordering ensures deterministic placement and clean diffs.

4. **Cross-page duplication gets caught in review.** If more than 2 entries are shared with another page file, the QE review will reject it. Invest in fresh research upfront rather than fixing rejections later.

5. **HTTPS is available more often than you think.** About 90% of sites that list HTTP URLs also support HTTPS. Always test the HTTPS version first — it's a free quality improvement.

6. **Shared data utilities prevent drift.** National-level data (bank info, legal facts, etc.) should come from shared modules, not be duplicated in every page file. When the shared data updates, all pages benefit.

7. **Registration count mismatches break CI.** After adding a page, verify that `files on disk == entries in loader map`. A missing registration is the most common test failure and the easiest to prevent.

8. **Generic descriptions like "provides services in the area" get rejected by every downstream review.** Include the person's name, years of experience, a credential, or a case count. Something verifiable.
