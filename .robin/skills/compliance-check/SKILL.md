# Compliance Check

Domain knowledge for the compliance step: verifying content and campaigns meet legal, platform, and brand requirements.

## Before Starting

1. Read `.robin/skills/compliance-check/learnings.md` for past mistakes
2. Identify the content type and distribution channel (email, blog, social, ads)
3. Know which regulations apply (CAN-SPAM, GDPR, FTC, platform-specific rules)
4. Check if the project has a brand guidelines document

## Core Methodology

### Compliance Areas

#### 1. Email Compliance (CAN-SPAM / GDPR)

**Required elements:**
- [ ] Physical mailing address in footer
- [ ] One-click unsubscribe link in footer
- [ ] Accurate sender name and email address
- [ ] Subject line is not misleading or deceptive
- [ ] Promotional emails identified as such (not disguised as transactional)
- [ ] Consent records for EU contacts (GDPR double opt-in)

**Prohibited:**
- Purchased or scraped email lists without consent
- Misleading subject lines
- Hidden or hard-to-find unsubscribe mechanisms
- Re-contacting unsubscribed recipients
- Sending from spoofed domains

#### 2. Advertising Compliance (FTC / Platform Rules)

**Required:**
- [ ] Claims are truthful and can be substantiated
- [ ] Testimonials reflect genuine experiences
- [ ] Paid partnerships and sponsorships are disclosed
- [ ] Comparison claims are fair and accurate
- [ ] No deceptive pricing or urgency ("only 3 left" when there are 300)

**Platform-specific:**
- Google Ads: follow editorial policies, no excessive capitalization, no misleading URLs
- Meta/Facebook: follow advertising standards, no discriminatory targeting
- LinkedIn: follow professional community policies

#### 3. Content Compliance

**Required:**
- [ ] No fabricated quotes, testimonials, or endorsements
- [ ] Statistics are attributed to real sources
- [ ] No plagiarized content
- [ ] Images are licensed or owned (not pulled from Google Image Search)
- [ ] No PII (personally identifiable information) published without consent
- [ ] Copyright attributions present for CC-licensed content

**Industry-specific:**
- Real estate: Fair Housing Act compliance (no discriminatory language)
- Financial: no guaranteed returns or misleading financial claims
- Healthcare: no unsubstantiated health claims

#### 4. Brand Compliance

- [ ] Brand name used consistently (correct capitalization, no abbreviations unless approved)
- [ ] Brand voice matches guidelines (tone, vocabulary, formality level)
- [ ] Logo usage follows brand guidelines (placement, sizing, clear space)
- [ ] Color usage matches brand palette
- [ ] No competitor brand names used in a way that could cause confusion

#### 5. Data Privacy

- [ ] No PII in URLs, filenames, or public-facing content
- [ ] Analytics tracking respects cookie consent (if applicable)
- [ ] Contact forms include privacy policy link
- [ ] Data collection is limited to what's needed for the stated purpose

### Review Workflow

1. **Identify applicable regulations** based on the content type and distribution channel.
2. **Run through the relevant checklists** above.
3. **Flag issues by severity:**
   - **Critical:** Legal violations (missing unsubscribe, false claims, PII exposure)
   - **Warning:** Brand inconsistencies, missing disclosures
   - **Info:** Best practice recommendations
4. **Provide specific remediation steps** for each issue.

## Quality Checklist

- [ ] All applicable regulatory requirements met
- [ ] No fabricated or unsubstantiated claims
- [ ] Required disclosures present (unsubscribe, physical address, sponsored content)
- [ ] Brand name and voice consistent
- [ ] No PII exposed
- [ ] Image licensing verified

## Common Mistakes to Avoid

1. **Assuming transactional emails are exempt from CAN-SPAM.** Even transactional emails must include a physical address and cannot be misleading. Only the unsubscribe requirement is relaxed.
2. **Using stock photos without checking the license.** Free stock photo sites have different license terms. Some require attribution, some prohibit commercial use. Verify the license for each image.
3. **Fabricating social proof.** "Join 10,000+ users" when you have 500 is a compliance violation, not creative marketing. Use real numbers or don't use numbers.
4. **Missing disclosure on paid/sponsored content.** If you have a financial relationship with a product you recommend, it must be disclosed. This is an FTC requirement, not optional.
5. **Ignoring platform-specific ad policies.** Each ad platform has its own rules. What's allowed on Google Ads may be prohibited on Facebook. Check each platform's current policies.

## Output Format

```markdown
## Compliance Review: [Content/Campaign Name]

### Verdict: APPROVED / BLOCKED / NEEDS_FIX

### Critical Issues (must fix before publish/send)
1. {issue} — {regulation} — {fix}

### Warnings
1. {issue} — {recommendation}

### Info
1. {best practice suggestion}

### Applicable Regulations
- {regulation 1}: COMPLIANT / NON-COMPLIANT
- {regulation 2}: COMPLIANT / NON-COMPLIANT
```
