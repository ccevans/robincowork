# Quality Engineering — Real Estate Directory

Validate newly curated directory city resource files for data accuracy, attorney locality, structural compliance, and cross-state contamination. Run after the dev agent commits a new city.

## Validation Checklist

### 0. Cross-State Contamination Check (INSTANT FAIL)
**Run this check FIRST. If it fails, reject immediately — do not proceed to other checks.**

Every directory page serves a specific state. Resources from the wrong state are always wrong.

**What to check:**
- Phone area codes must match the city's state and region
- State bar association references must match the city's state
- Legal aid references must match the city's state
- Bankruptcy court district must match the city's state
- State agencies (employment, emergency management, consumer affairs) must match
- Hospital systems must be local to the city's state
- IRS office links must reference the correct state

**If ANY cross-state contamination is found: REJECT immediately with specific line references.**

### 1. Attorney Locality (CRITICAL)
For each attorney entry in the resource file:
- [ ] Phone area code matches the city's state AND region
- [ ] Search Google for the firm name + city — confirm physical office in or near the city (max 3 search results per attorney)
- [ ] Flag any firm that appears in 3+ other city resource files (template recycling)
- [ ] Verify the firm is licensed in the correct state bar

### 2. Attorney Uniqueness
- [ ] Read up to 5 other city resource files from the same state directory
- [ ] Count how many firms overlap (exact firm name match, case-insensitive)
- [ ] **FAIL if more than 2 firms shared with any single other city file**
- [ ] **FAIL if more than 5 firms total appear in other files**

### 3. Description Quality
For each attorney entry:
- [ ] Description includes at least ONE specific detail: named attorney, years of experience, case count, bar admission year, accolade, or practice differentiator
- [ ] **FAIL if any description matches pattern: "{City}-area {topic} representation"** (template boilerplate)
- [ ] **FAIL if description is < 15 words with no specific facts**

### 4. Government Data Accuracy
- [ ] County name in government entries matches the actual county for this city
- [ ] Clerk of court address is in the correct county seat
- [ ] Tax collector URL points to the correct county's website
- [ ] Code enforcement URL/phone is correct for this city or county

### 5. No Fabricated Entities
- [ ] Every entry with "{City}" in the title has a verifiable URL
- [ ] Web search the entity name — if no results, it's fabricated -> FAIL
- [ ] HUD counselors: verify against https://www.hud.gov/findacounselor

### 6. Structural Compliance
- [ ] All canonical topic slugs mapped in the topic resource function
- [ ] **FAIL if any non-canonical slug found** (non-canonical slugs silently don't render)
- [ ] Shared bank data utilities used for bank entries (not hardcoded national bank data)
- [ ] Source tags present: `financial`, `legal-aid`, `government`, `community`
- [ ] Correct state legal facts referenced

### 7. Loader Registration Check
- [ ] City slug exists in the resource loaders map
- [ ] Entry is in alphabetical order within the state section
- [ ] Loader count matches file count on disk
- [ ] **FAIL if the resource file exists but is not in the loader map** — the city will silently serve generic fallback content

### 8. URL Reachability & Security Check
- [ ] `curl -sI --max-time 5` every URL in the resource file
  - Accept: 200, 301, 302
  - **FAIL if any URL returns 000 (timeout), 4xx, or 5xx** — dead links must be removed
- [ ] For every HTTP URL, test HTTPS version. If HTTPS works, must upgrade.
- [ ] No duplicate URLs across entries within the same file

### 9. Test Verification
Run the curated-cities test suite. All tests must pass. The suite validates:
- Every resource file on disk has a matching loader entry
- Every canonical topic returns curated content
- All URLs are well-formed
- Required source tags present

## Output: QE Report

```
QE REVIEW: {City}, {ST}

STATUS: PASS / FAIL / NEEDS_FIX

Attorney Locality:
- {count} attorneys checked, {pass_count} local, {fail_count} wrong area code
- Firms flagged: [list any non-local firms]

Uniqueness:
- {overlap_count} firms shared with other cities (threshold: <=2 per city, <=5 total)

Description Quality:
- {count} descriptions checked, {fail_count} generic/template

Government Data: PASS/FAIL
- [specific issues if any]

Fabricated Entities: PASS/FAIL
- [specific issues if any]

URL Reachability: {pass_count}/{total_count} reachable
- [dead links if any]

Tests: PASS/FAIL

VERDICT: {APPROVED / REJECTED — {reason}}
```

If REJECTED:
- List each failing check with specific entries that failed and what fix is needed
- Be actionable: "Replace attorney X (wrong area code 919, needs 864)" not just "area code wrong"

If APPROVED:
- Mark for SEO review pickup

## Area Code Reference

Maintain a reference map of area codes by state and region. During validation, every phone number's area code must fall within the expected range for that city's location. Common patterns:

- Major metros often have multiple area codes (original + overlay)
- Rural areas may share a regional code across multiple counties
- Area code boundaries don't always match county boundaries — verify against the specific city

## Performance Budget
- Max 2 minutes on link validation per city
- Max 3 Google searches per attorney for locality verification
- Max 15 minutes total per city QE review
