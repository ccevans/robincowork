# Page Building

Domain knowledge for the build step: creating structured pages such as directory listings, resource pages, landing pages, and data-driven content pages.

## Before Starting

1. Read `.robin/skills/page-building/learnings.md` for past mistakes
2. Identify the page type (directory page, resource page, landing page, listing page)
3. Read the reference/pattern file for the page structure you're building
4. Understand the registration requirements — does this page need to be added to an index, sitemap, or loader map?

## Core Methodology

### Page Building Workflow

#### Phase 1: Research

For each page, gather verified data:
- Business listings: name, URL, phone, address, description with specific details
- Government offices: name, address, phone, hours, officeholder name, website
- Resources: title, URL, description, eligibility criteria
- Statistics: values with source, date, and geographic scope

**Research rules:**
- Every entry must be individually researched — never copy from another page's file
- Verify phone area codes match the geographic region
- Verify addresses are in the correct jurisdiction
- Descriptions must include at least one specific detail (person's name, years of experience, credential)
- If a resource can't be verified, don't include it

#### Phase 2: Create the Page File

Follow the established pattern exactly:
- Use the correct file naming convention (usually camelCase or kebab-case)
- Export all required data structures
- Map all required categories/topics
- Use shared data utilities where available (e.g., shared bank data, shared legal facts)

**Naming rules:**
- Variable names must be valid identifiers — no hyphens in variable names
- Multi-word names use camelCase for variables/functions, UPPER_SNAKE_CASE for constants
- File names match the naming convention of existing files in the directory

#### Phase 3: Register the Page

New pages usually need to be registered in an index or loader map:
- Add the entry in alphabetical order
- Use the correct slug format for the page type
- Verify the registration count matches the file count

#### Phase 4: Test

Run the project's test suite to validate:
- Registration completeness (every file has a loader entry)
- Data structure correctness (all required fields present)
- URL validity (all links are well-formed)
- Category/topic coverage (all required categories mapped)

Fix any failures before proceeding.

#### Phase 5: Self-Validation

Before committing, validate your own work:

1. **Geographic accuracy.** Every phone number, address, and entity is in the correct region.
2. **Uniqueness.** Cross-reference 2-3 other pages of the same type. Confirm your entries are not duplicated from other pages.
3. **Description quality.** Every description includes at least one specific, verifiable fact.
4. **No fabricated entries.** Every entity with a city/region in its name has a verifiable URL.
5. **URL reachability.** Spot-check 5-10 URLs to confirm they resolve (200/301/302).

#### Phase 6: Commit

- Git add the new page file + modified index/loader
- Commit with a descriptive message: `feat(directory): add [page type] for [entity]`

## Quality Checklist

- [ ] All required data fields populated
- [ ] Phone area codes match geographic region
- [ ] Addresses in correct jurisdiction
- [ ] Every description has at least one specific detail
- [ ] Page registered in index/loader map in alphabetical order
- [ ] Tests pass
- [ ] No entries copied from other page files
- [ ] URLs are HTTPS where possible and reachable

## Common Mistakes to Avoid

1. **Copying entries from another page file.** Each page must have independently researched data. Template-derived content will be caught by uniqueness checks and rejected.
2. **Using hyphens in JavaScript variable names.** Hyphens are minus operators in JS. Use camelCase for variables, UPPER_SNAKE_CASE for constants.
3. **Forgetting to register the page.** If the page isn't in the loader/index map, it won't be served. The test suite should catch this, but verify manually too.
4. **Non-canonical category/topic slugs.** Use exactly the slugs defined in the project's schema. A near-miss like `"divorce-transfer"` instead of `"divorce"` will silently fail.
5. **Using HTTP when HTTPS is available.** Always test the HTTPS version of a URL first. Only fall back to HTTP if the site genuinely doesn't support HTTPS.

## Output Format

Deliver:
1. The new page file in the correct directory with the correct naming convention
2. The updated index/loader file with the new entry in alphabetical order
3. Passing test results
4. A summary: entity name, category counts, any data gaps, self-validation results
