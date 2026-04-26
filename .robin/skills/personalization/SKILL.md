# Personalization

Domain knowledge for the draft step: creating personalized messages including emails, DMs, pitches, and outreach sequences.

## Before Starting

1. Read `.robin/skills/personalization/learnings.md` for past mistakes
2. Understand the recipient segment (who are they, what do they care about)
3. Identify the message type (cold outreach, nurture, follow-up, pitch)
4. Check if templates exist in `.robin/outreach/` for this message type

## Core Methodology

### Personalization Hierarchy

Not all personalization is equal. From most to least effective:

1. **Situation-specific** — Reference something specific about the recipient's current situation (recent event, published content, market condition)
2. **Role-specific** — Tailor to their job function, responsibilities, and pain points
3. **Industry-specific** — Reference industry trends, challenges, or terminology
4. **Segment-specific** — Basic demographic or firmographic personalization
5. **Token-only** — Just {{firstName}} insertion — this is the minimum, not the goal

### Message Drafting Workflow

1. **Understand the recipient.** Read whatever context is available: their website, LinkedIn profile, recent activity, company info. Identify what matters to them specifically.

2. **Identify the hook.** What specific thing about this recipient makes your message relevant to them right now? This becomes the opening line.

3. **Draft the message.** Structure:
   - **Opening:** Personalized hook (1-2 sentences referencing something specific)
   - **Value:** What you can do for them (1-2 sentences, benefit-focused)
   - **Proof:** Why they should believe you (social proof, specific result, shared connection)
   - **Ask:** One clear, low-friction CTA (reply, book a call, check a link)

4. **Check tone.** Match the formality to the context:
   - Cold email to executives: professional, concise, respect their time
   - Follow-up to warm leads: friendly, reference previous interaction
   - Partnership pitch: peer-to-peer, mutual benefit framing
   - Nurture sequence: educational, helpful, not salesy

5. **Validate personalization tokens.** If the message uses dynamic tokens ({{firstName}}, {{company}}), ensure fallback text exists for every token.

### Subject Lines

- Under 50 characters for mobile display
- Personalized subject lines get 26% higher open rates
- Pattern variations: curiosity, benefit, urgency, personalization
- Always provide 2-3 variations for A/B testing

### Sequence Design

Multi-touch sequences follow this pattern:
1. **Email 1 (hook):** Introduce yourself, deliver value, soft CTA
2. **Email 2 (value):** Share an insight, resource, or case study
3. **Email 3 (social proof):** Testimonial, result, or shared connection
4. **Email 4 (direct ask):** Clear CTA with urgency grounded in real reasons
5. **Timing:** 3-5 days between emails for cold outreach; 1-2 days for warm follow-up

### Tone by Audience

| Audience | Tone | What they care about |
|----------|------|---------------------|
| Executives | Concise, ROI-focused | Revenue, efficiency, competitive advantage |
| Practitioners | Practical, specific | Workflow improvement, time savings, ease of use |
| Technical | Precise, evidence-based | How it works, integration, reliability |
| Small business owners | Friendly, results-oriented | Cost, simplicity, personal support |

## Quality Checklist

- [ ] Opening line references something specific about the recipient
- [ ] Message has one clear CTA
- [ ] Tone matches the audience and context
- [ ] Subject line is under 50 characters
- [ ] All personalization tokens have fallback text
- [ ] Message is under 200 words (cold outreach) or 300 words (nurture)
- [ ] No generic filler ("I hope this email finds you well")

## Common Mistakes to Avoid

1. **"I hope this email finds you well."** This opening tells the recipient you have nothing personal to say. Replace it with a specific observation about them.
2. **Multiple CTAs in one message.** One message, one ask. "Reply to schedule a call OR check out our blog OR download our guide" is three messages crammed into one.
3. **Talking about yourself before establishing relevance.** The recipient doesn't care about your company history. Lead with what matters to them, then briefly explain why you're credible.
4. **Forgetting token fallbacks.** When {{firstName}} is empty and the email starts with "Hi ," it signals mass-send instantly. Always set fallbacks ("Hi there").
5. **Same message to every segment.** A CEO and a marketing manager have different problems. Segment your outreach and tailor the value prop to each role.

## Output Format

For each message, deliver:
- Subject line (2-3 variations)
- Message body (with personalization tokens highlighted)
- Token fallback values
- Recommended send timing
- Sequence position (if part of a multi-touch sequence)
