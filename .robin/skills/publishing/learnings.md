# publishing — Learnings

Capture lessons learned from each run.

1. **`git add .` has caused more accidental publishes than any other command.** Env files, debug logs, and half-finished drafts all get swept up. Always use `git add [specific files]`.

2. **Post-publish verification catches rendering issues that tests miss.** Tests verify data structure. Post-publish verification catches CSS issues, missing images, and broken layouts that only appear on the live page.

3. **TODO markers in published content are visible to users.** Search engines index them. Readers see them. Always grep for TODO/FIXME before publishing.

4. **Sitemap updates are not instant.** After publishing a new page, it may take hours or days for the sitemap to regenerate and for search engines to discover the page. This is normal, not a failure.

5. **Skipping review gates "just this once" becomes a habit.** The first time you skip QE review and nothing breaks, it feels efficient. The tenth time, a geographic error reaches production. Hold the review gates consistently.

6. **PRs with descriptive summaries get reviewed faster.** "Add blog post" tells the reviewer nothing. "Publish 2,500-word guide on [topic] targeting [keyword], passed editorial + SEO review" gives them confidence to approve quickly.

7. **Feature branches prevent deploy conflicts.** When two people publish to main simultaneously, one overwrites the other. Feature branches + PRs serialize changes safely.
