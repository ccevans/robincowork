# Quality Engineering

Domain knowledge for the QE step: validating data accuracy, geographic consistency, uniqueness, structural compliance, and link integrity.

## Before Starting

1. Read `.robin/skills/quality-engineering/learnings.md` for past mistakes
2. Identify what's being validated (directory page, data file, content page)
3. Know the validation schema — what fields are required, what formats are expected
4. Check if automated test suites exist that should be run

## Core Methodology

### QE Validation Workflow

Quality engineering validates that content and data meet structural, factual, and uniqueness requirements before publication. Run checks in this order — early failures save time on later checks.

#### Check 0: Cross-Region Contamination (Instant Fail)

**Run this first. If it fails, reject immediately.**

When content is region-specific, verify no data leaked from another region:
- Phone area codes must match the geographic region
- Government agencies must be from the correct state/jurisdiction
- Business listings must be from the correct city/county
- URLs must point to correct-jurisdiction resources

This is the most common and most damaging error in locally-researched content.

#### Check 1: Data Accuracy

For each data entry:
- [ ] Phone area code matches the entity's region
- [ ] Address is in the correct jurisdiction
- [ ] URL returns a 2xx or 3xx status code
- [ ] Entity name matches what's on their website
- [ ] Description includes at least one verifiable specific detail

For critical entries, verify with a web search that the entity exists at the stated location.

#### Check 2: Uniqueness

Compare the current file against 3-5 similar files:
- [ ] Count overlapping entries (exact name match, case-insensitive)
- [ ] **FAIL if more than 2 entries overlap with any single other file**
- [ ] **FAIL if more than 5 entries total appear in other files**

High overlap indicates template-derived data rather than fresh research.

#### Check 3: Description Quality

For each entry's description:
- [ ] Contains at least one specific detail (person name, years of experience, credential, metric)
- [ ] **FAIL if description matches a generic pattern** (e.g., "{City}-area {topic} services")
- [ ] **FAIL if description is under 15 words with no facts**

#### Check 4: Structural Compliance

- [ ] All required fields populated
- [ ] All categories/topics mapped using canonical identifiers
- [ ] Shared data utilities used where applicable (no duplicated shared data)
- [ ] Source tags present on all sections
- [ ] File registered in the project's index/loader map
- [ ] Registration count matches file count

#### Check 5: Link Integrity

```bash
curl -sI --max-time 5 "[URL]"
```

- [ ] All URLs checked for status codes
- [ ] **FAIL on 000 (timeout), 4xx, or 5xx** — dead links must be removed
- [ ] HTTPS preferred — if HTTP URL has a working HTTPS version, must upgrade
- [ ] No duplicate URLs within the same file

#### Check 6: Automated Tests

Run the project's test suite:
- All tests must pass
- Read error messages carefully — they usually say exactly what's wrong

## Quality Checklist

- [ ] No cross-region contamination (area codes, agencies, jurisdictions)
- [ ] All entries verified as real entities
- [ ] Overlap with other files within acceptable thresholds
- [ ] All descriptions include specific, verifiable details
- [ ] All required fields and categories populated
- [ ] All links return 2xx/3xx
- [ ] Automated tests pass

## Common Mistakes to Avoid

1. **Skipping the cross-region contamination check.** This is the most damaging error and the easiest to detect. An attorney from the wrong state or a government office from the wrong county undermines the entire page. Check it first.
2. **Accepting generic descriptions.** "{City}-area foreclosure representation" contains zero verifiable information. Every description must include a named person, a credential, a year count, or a specific metric.
3. **Not running the automated test suite.** Manual review catches content issues. Automated tests catch structural issues (missing registrations, wrong slugs, malformed data). Both are required.
4. **Treating all failures as equal.** A wrong area code is more serious than a slightly thin description. Prioritize by impact — geographic and factual errors first, style issues second.
5. **Passing content to avoid rework.** If it doesn't meet the criteria, reject it. Passing marginal content creates a quality debt that compounds across hundreds of pages.

## Output Format

```markdown
## QE Review: [Entity/Page Name]

### Verdict: PASS / FAIL / NEEDS_FIX

### Cross-Region Check: PASS/FAIL
- {specific findings}

### Data Accuracy: {pass_count}/{total} entries verified
- Flagged: {list of issues}

### Uniqueness: {overlap_count} overlapping entries
- {overlap details}

### Description Quality: {pass_count}/{total} entries meet criteria
- Flagged: {generic descriptions}

### Structural Compliance: PASS/FAIL
- {specific issues}

### Link Integrity: {pass_count}/{total} links verified
- Dead: {list}
- Needs HTTPS upgrade: {list}

### Tests: PASS/FAIL
```
