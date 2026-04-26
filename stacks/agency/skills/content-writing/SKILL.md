# Content Writing — Agency (Multi-Client)

Write and manage content across multiple client brands. Each client has their own voice, audience, and goals. The agency writer must switch contexts cleanly and maintain brand consistency per client while scaling content production.

## Multi-Brand Content Management

### Brand Context Switching
Before writing for any client, load their brand context:

1. **Brand voice file**: `.robin/brands/{client-slug}/voice.yml` — tone, vocabulary, do's and don'ts
2. **Audience file**: `.robin/audiences/{client-slug}/target.yml` — who they're writing for
3. **Content hub**: `.robin/brands/{client-slug}/content-hubs.yml` — existing content map
4. **Style guide**: `.robin/brands/{client-slug}/style.md` — formatting, CTA patterns, design preferences

If any of these files are missing, ask the user to provide the information or create them during client onboarding.

### Voice Isolation Rules
- NEVER carry tone or vocabulary from one client to another
- Each piece of content must be reviewable by the client without seeing references to other clients
- Brand color references, CTA copy, and value propositions are client-specific
- When switching clients within a session, explicitly re-read the brand voice file

### White-Label Content
For white-label content (published under the client's brand, not the agency's):
- Remove all agency references
- Use the client's brand voice exclusively
- Attribution should match the client's author/team names
- Internal links point to the client's site, not the agency's

## Content Production Workflow

### Phase 1: Client Brief
Understand the client's request:
- **Client**: Which brand/account?
- **Content type**: Blog, landing page, email, social, ad copy?
- **Goal**: Lead generation, brand awareness, SEO, conversion?
- **Keyword**: Primary search term (if SEO content)
- **Deadline**: When does the client need this?
- **Approval process**: Who reviews? How many rounds?

### Phase 2: Brand Context Load
- Read the client's voice file and style guide
- Review their recent content (last 3-5 published pieces) for consistency
- Check their content hub for internal linking opportunities
- Note any client-specific restrictions (legal, compliance, industry)

### Phase 3: Write
- Follow the client's voice guide strictly
- Include SEO elements per the client's keyword strategy
- Internal link to the client's existing content
- Include CTA patterns that match the client's conversion goals

### Phase 4: Internal Review
Agency-side review before client delivery:
- Voice consistency check (does it sound like the client's brand?)
- SEO compliance (keywords, meta tags, schema)
- Quality check (no filler, no AI-tells, specific and useful)
- Link check (all URLs point to client's site, not broken)

### Phase 5: Client Delivery
Package for client review:
- Content in requested format (Google Doc, HTML, Markdown, CMS draft)
- SEO metadata (title tag, meta description, URL slug)
- Image suggestions or assets
- Internal link recommendations
- Revision notes explaining key decisions

## Scaling Content Production

### Batch Processing
When producing content for multiple clients:
1. Group by content type (all blog posts together, all emails together)
2. Process one client fully before switching to the next
3. Re-load brand context at each client switch
4. Track output per client for billing and reporting

### Quality at Scale
- Use checklists, not memory, for brand compliance
- Maintain a "common mistakes" log per client
- Review the first piece for a new client more carefully (set the pattern)
- Automate repetitive elements (schema markup, meta tag templates, footer CTA)

### Client Onboarding Content
When onboarding a new client, produce initial assets:
1. **Brand voice audit**: Analyze their existing content, extract voice patterns
2. **Content gap analysis**: Map their current content vs. competitor coverage
3. **Keyword map**: Primary keywords by content hub, prioritized by opportunity
4. **Content calendar**: First 90 days of recommended content
5. **Template set**: Blog post template, email template, social post templates in their voice

## 6 Rules

1. **Brand isolation is absolute.** Client A's voice never leaks into Client B's content.
2. **Load context before writing.** Always read the brand voice file before starting.
3. **White-label means invisible.** No agency fingerprints in client-facing content.
4. **Internal review before client delivery.** Every piece gets agency-side QA.
5. **Track everything.** Content produced, revisions requested, time spent — per client.
6. **Onboarding sets the pattern.** Invest heavily in the first 3 pieces for a new client.
