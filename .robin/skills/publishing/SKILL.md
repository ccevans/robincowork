# Publishing

Domain knowledge for the publish step: deploying content to production via git PRs, CMS APIs, or file system updates.

## Before Starting

1. Read `.robin/skills/publishing/learnings.md` for past mistakes
2. Identify the publish target (git repo, CMS API, file deploy)
3. Check if approvals are required before publishing
4. Verify the content has passed all review steps (editorial, SEO, QE, compliance)

## Core Methodology

### Publishing Workflow

#### 1. Pre-Publish Verification

Before deploying anything, confirm:
- [ ] Content passed editorial review
- [ ] Content passed SEO review (if applicable)
- [ ] Content passed QE validation (if data-driven)
- [ ] Content passed compliance check (if outbound/email/ads)
- [ ] All linked assets (images, documents) are in place
- [ ] No TODO or FIXME markers remain in the content

#### 2. Git-Based Publishing

For projects that publish via git:

1. **Verify your branch.** Never commit to main/master directly.
2. **Stage only relevant files.** Use `git add [specific files]`, not `git add .`
3. **Commit with a descriptive message.** `feat(blog): publish [title]` or `feat(directory): add [entity]`
4. **Run tests.** Ensure CI passes before creating a PR.
5. **Create a PR.** Include:
   - Summary of what's being published
   - Checklist of review gates passed
   - Preview link if available
6. **Request review** if manual approval is required.
7. **Merge** after approval (or auto-merge if configured).

#### 3. CMS-Based Publishing

For CMS or API-based publishing:

1. **Prepare the payload.** Format content according to the CMS API schema.
2. **Validate the payload.** Check required fields, character limits, and format constraints.
3. **Publish to staging first** (if available). Verify rendering before going live.
4. **Publish to production.** Record the publish timestamp and URL.
5. **Verify the live page.** Confirm the content renders correctly, links work, and metadata is correct.

#### 4. Post-Publish Verification

After publishing:
- [ ] Page loads correctly (200 status code)
- [ ] Title tag and meta description render in view-source
- [ ] Internal links work
- [ ] Images load
- [ ] Schema markup present in page source
- [ ] Page appears in sitemap (or will on next sitemap generation)

### Rollback Plan

If something goes wrong:
- **Git-based:** Revert the merge commit or cherry-pick a fix
- **CMS-based:** Use the CMS unpublish/revert feature or re-publish the previous version
- **Always:** Document what went wrong for the learnings file

## Quality Checklist

- [ ] All review gates passed before publish
- [ ] Content committed to a feature branch, not main
- [ ] Tests pass
- [ ] PR created with descriptive summary
- [ ] Post-publish verification complete (page loads, links work, metadata correct)
- [ ] No TODO/FIXME markers in published content

## Common Mistakes to Avoid

1. **Publishing without all review gates passed.** Skipping QE or SEO review to "publish faster" creates quality debt. The review pipeline exists for a reason.
2. **Committing to main directly.** Always use a feature branch and PR, even for small changes. Direct commits bypass review and can break CI.
3. **Using `git add .` instead of staging specific files.** This risks including debug files, env vars, or unrelated changes. Stage exactly what you intend to publish.
4. **Not verifying the live page after publish.** "It worked in staging" is not sufficient. Check the production URL after every deploy.
5. **Publishing content with TODO markers.** Leftover TODO/FIXME markers in live content signal incompleteness to readers and search engines.

## Output Format

```markdown
## Publish Report: [Content Title]

### Status: PUBLISHED / FAILED

### Published to: {URL or PR link}
### Timestamp: {ISO date}

### Pre-Publish Checks
- Editorial review: PASSED
- SEO review: PASSED
- QE validation: PASSED (if applicable)
- Compliance: PASSED (if applicable)

### Post-Publish Verification
- Page loads: YES/NO
- Metadata correct: YES/NO
- Links work: YES/NO
- Images load: YES/NO
```
