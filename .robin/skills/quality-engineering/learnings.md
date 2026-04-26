# quality-engineering — Learnings

Capture lessons learned from each run.

1. **Cross-region contamination is the #1 rejection reason.** Wrong area codes, wrong state agencies, or government offices from the wrong county. Check this first — it takes 30 seconds and catches the most damaging errors.

2. **Generic descriptions always get through to QE.** Writers consistently produce "{City}-area {topic} services" descriptions despite being told not to. Have a zero-tolerance policy — reject every generic description immediately.

3. **High overlap between files signals copy-paste research.** When 3+ entries are shared with another file, the researcher likely copied from an existing file instead of doing fresh research. This is a structural quality problem, not a minor issue.

4. **Government website URLs are the most fragile links.** County sites reorganize frequently. A link that worked during research may be broken by the time QE reviews it. Give government links a 10-second timeout before declaring them dead.

5. **Automated test failures usually have clear error messages.** When tests fail, read the error message — it almost always says which file, which field, or which slug is wrong. Don't start guessing before reading the error.

6. **HTTPS upgrades are free quality improvements.** About 90% of HTTP URLs also work with HTTPS. Checking for HTTPS availability takes seconds and improves security signals.

7. **Passing marginal quality to avoid rework creates compounding debt.** One borderline page is fine. Fifty borderline pages means a massive cleanup project later. Hold the line on quality criteria consistently.

8. **Area codes are the fastest geographic validation.** Before checking addresses or entity names, verify phone area codes match the expected region. Wrong area codes catch 80% of geographic contamination.
