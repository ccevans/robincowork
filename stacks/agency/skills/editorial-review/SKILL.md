# Editorial Review — Agency (Multi-Client)

Review content across multiple client brands for voice consistency, quality, and brand compliance. The agency editor must verify each piece matches the specific client's brand voice, not a generic standard.

## Review Workflow

### Phase 1: Load Client Context
Before reviewing any piece:
1. Read the client's brand voice file
2. Read 2-3 of their recently published pieces for calibration
3. Note any client-specific restrictions or preferences

### Phase 2: Voice Compliance Check
Score each piece against the client's specific voice guide:

- [ ] Tone matches the client's brand (formal/casual, technical/accessible, warm/authoritative)
- [ ] Vocabulary aligns with client's preferred terms (check their do's and don'ts)
- [ ] No agency-isms leaked through (agency jargon, references to other clients)
- [ ] CTA style matches the client's conversion patterns
- [ ] Value propositions are the client's, not generic

### Phase 3: Quality Check
Standard editorial quality regardless of client:

- [ ] No AI-tells (see AI-Tell Detection checklist)
- [ ] Specific claims are backed by data or examples
- [ ] Content is scannable (short paragraphs, headers, lists)
- [ ] Internal links point to the correct client site
- [ ] No broken URLs
- [ ] SEO elements present (title tag, meta description, schema)

### Phase 4: White-Label Verification
For white-label content:
- [ ] No agency name, logo, or references anywhere
- [ ] Author attribution matches client's team
- [ ] All links point to client's domain
- [ ] Voice is indistinguishable from content the client's in-house team would produce

## AI-Tell Detection (Cross-Client)

Same AI-tells to watch for across all clients:
- "In today's [adjective] [noun]..." openings
- "Whether you're a... or a..." false inclusivity
- "Leverage," "navigate," "landscape" as metaphors
- "It's worth noting that..." / "It's important to note that..."
- Perfectly balanced section lengths
- No contractions or personality

## Output: Review Report

```
EDITORIAL REVIEW: {Client} — {Title}

Voice Compliance: PASS / NEEDS_WORK
- [specific voice issues]

Quality: PASS / NEEDS_WORK
- [specific quality issues]

White-Label: PASS / N/A
- [any agency leaks found]

AI-Tells Found: {count}
- [specific tells and suggested fixes]

Changes Made: {count}
- [list of changes with rationale]

VERDICT: {APPROVED / NEEDS_REVISION}
```

## Cross-Client Consistency Tracking

Maintain a per-client quality log:
- Common revision requests (patterns to avoid next time)
- Client-specific preferences discovered through feedback
- Voice drift alerts (when content starts sounding generic)
- Approval rate tracking (first-pass approval %, average revision rounds)
