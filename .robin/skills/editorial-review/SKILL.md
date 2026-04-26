# Editorial Review

Domain knowledge for the review step: evaluating content for accuracy, tone, brand voice, readability, and overall quality.

## Before Starting

1. Read `.robin/skills/editorial-review/learnings.md` for past mistakes
2. Read the content brief or job prompt to understand the content's goals
3. Identify the target audience and brand voice
4. Check if brand voice guidelines exist in the project

## Core Methodology

### Review Workflow

1. **Read the full piece first.** Understand the overall structure, argument, and intent before marking individual issues. Don't start editing from line 1 — context matters.

2. **Evaluate structure.** Does the piece flow logically? Does each section build on the previous one? Is the most important information easy to find?

3. **Check accuracy.** Are claims supported? Are statistics cited with sources and dates? Are examples realistic?

4. **Assess voice and tone.** Does this sound like the target brand voice? Is the tone appropriate for the audience?

5. **Edit for clarity.** Cut filler, strengthen verbs, simplify complex sentences. Every sentence should earn its place.

6. **Verify SEO elements.** Title tag, meta description, H1, keyword usage, internal links — all present and properly formatted.

7. **Final read-through.** Read the piece one more time after edits, looking for flow and rhythm. Read it as the target reader would.

### Editorial Criteria

**Structure:**
- Clear heading hierarchy (H1 > H2 > H3, no skipping levels)
- Each section answers one clear question
- Opening answers the reader's primary question within 200 words
- CTA is clear, specific, and positioned at natural decision points
- Table of contents for pieces over 2,000 words

**Accuracy:**
- Statistics include source and date
- Claims are supported by evidence or examples
- No fabricated data, quotes, or entities
- Technical terminology used correctly

**Voice:**
- Consistent tone throughout (no shifts between formal and casual)
- Second person ("you") for reader-facing content
- Active voice preferred over passive
- No corporate jargon ("leverage," "utilize," "synergize")
- No clickbait or hype language

**Readability:**
- Paragraphs: 2-4 sentences maximum
- Sentences: varied length, but bias toward shorter
- Lists used for sequential steps and comparisons
- Bold used sparingly (2-3 key phrases per section)
- No walls of text

**SEO:**
- Title tag: under 60 characters, includes primary keyword
- Meta description: 150-160 characters, includes keyword and CTA
- H1 includes primary keyword
- Primary keyword in first 100 words
- 3-5 internal links distributed across sections

### Review Severity Levels

- **Must fix:** Factual errors, broken links, missing required elements, brand voice violations, misleading claims
- **Should fix:** Structural issues, readability problems, SEO gaps, weak CTAs
- **Nice to fix:** Style preferences, minor wording improvements, optional enhancements

### Feedback Format

When reviewing for another agent or writer, provide:
- The specific issue (quote the problem text)
- Why it's a problem
- A suggested fix or alternative

Bad: "This section needs work."
Good: "The opening paragraph buries the answer. Move the key stat from paragraph 3 to the first sentence."

## Quality Checklist

- [ ] Content answers the reader's primary question early
- [ ] Every section has a clear purpose
- [ ] Statistics are sourced and dated
- [ ] Voice is consistent and matches the target audience
- [ ] No paragraphs longer than 4 sentences
- [ ] SEO elements present and properly formatted
- [ ] Internal links distributed across the piece (not clustered)
- [ ] CTA is clear, specific, and benefit-focused
- [ ] No filler phrases or generic advice

## Common Mistakes to Avoid

1. **Editing without reading the whole piece first.** Marking issues in section 1 before understanding the full argument leads to bad feedback. The author may address your concern later in the piece.
2. **Genericizing unique insights.** When the author shares a specific example or experience, don't rewrite it into generic advice. The specificity is what makes it valuable.
3. **Over-correcting tone.** A slightly informal tone in educational content is intentional. Don't formalize it into corporate language unless the brief specifically calls for formality.
4. **Flagging style preferences as errors.** "I would have written this differently" is not the same as "this is wrong." Only flag things that are objectively incorrect, off-brand, or confusing.
5. **Not providing alternatives.** "This doesn't work" without a suggestion is unhelpful. Always include what you'd recommend instead.

## Output Format

```markdown
## Editorial Review: [Content Title]

### Verdict: APPROVED / NEEDS_REVISION

### Must Fix
1. {issue} — {why} — Suggested: {fix}

### Should Fix
1. {issue} — {why} — Suggested: {fix}

### Nice to Fix
1. {suggestion}

### Strengths
- {what works well in this piece}
```
