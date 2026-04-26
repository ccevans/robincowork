# Email Sending

Domain knowledge for the send step: delivering emails and messages through APIs, managing send timing, and tracking delivery.

## Before Starting

1. Read `.robin/skills/email-sending/learnings.md` for past mistakes
2. Verify the email content has passed compliance review (CAN-SPAM, GDPR)
3. Check sending domain health (SPF, DKIM, DMARC records)
4. Verify recipient list is clean (no suppressed addresses, no hard bounces)

## Core Methodology

### Send Workflow

#### 1. Pre-Send Checks

- [ ] Email content passed compliance review
- [ ] Recipient list scrubbed against suppression list
- [ ] Personalization tokens tested with sample data (including empty values)
- [ ] Plain text fallback version exists
- [ ] Unsubscribe link present and functional
- [ ] Physical address in footer
- [ ] Sender name and reply-to address are accurate
- [ ] Send volume within daily limits

#### 2. Sending Strategy

**Timing:**
- Consumer audiences: Tuesday-Thursday, 10 AM - 2 PM local time
- Business audiences: Monday-Friday, 8 AM - 11 AM local time
- Respect recipient timezone when available
- Space sends to avoid triggering rate limits

**Volume:**
- Warm up new sending domains gradually (start with 50/day, increase over 2-4 weeks)
- Don't send more than the domain's daily reputation allows
- Segment large sends into batches with delays between batches

**Frequency caps:**
- No more than 3 marketing emails per week to the same recipient
- Transactional emails (order confirmations, password resets) are exempt
- Track cross-campaign frequency — one campaign's emails count toward the cap

#### 3. Send Execution

1. **Dry run first** (when available). Send to test addresses to verify rendering.
2. **Send in batches.** Break large lists into segments. Monitor delivery rates between batches.
3. **Monitor in real-time.** Watch for bounce spikes, complaint spikes, or delivery failures.
4. **Stop on anomalies.** If bounce rate exceeds 5% or complaint rate exceeds 0.1%, pause and investigate.

#### 4. Post-Send Monitoring

- Track delivery rate (should be >98%)
- Track bounce rate (hard bounces <2%, soft bounces <5%)
- Track complaint rate (should be <0.1%)
- Remove hard bounces from the list immediately
- Record metrics for the campaign report

### Bounce Handling

| Type | Action | Timing |
|------|--------|--------|
| Hard bounce (invalid address) | Remove from list permanently | Immediately |
| Soft bounce (mailbox full) | Retry once | After 24 hours |
| Soft bounce (3 consecutive) | Remove from active list | After 3rd attempt |
| Complaint (spam report) | Suppress permanently | Immediately |
| Unsubscribe | Suppress permanently | Immediately |

## Quality Checklist

- [ ] Compliance review passed
- [ ] Suppression list applied
- [ ] Personalization tokens tested
- [ ] Plain text fallback exists
- [ ] Unsubscribe link functional
- [ ] Send volume within domain limits
- [ ] Dry run completed
- [ ] Post-send metrics recorded

## Common Mistakes to Avoid

1. **Sending without scrubbing against the suppression list.** One email to a suppressed recipient can result in a CAN-SPAM complaint. Always apply the suppression list before every send.
2. **Sending a large volume on a new domain.** Email reputation takes time to build. Start with 50-100/day and ramp up over weeks, not all at once.
3. **Ignoring bounce spikes.** A sudden increase in bounces signals a list quality problem. Pause and investigate before continuing.
4. **No plain text fallback.** 10-15% of email opens are in plain text mode. Without a plain text version, those recipients see nothing useful.
5. **Sending at the same time to every timezone.** An email sent at 2 PM ET arrives at 11 AM PT — fine. But it arrives at 8 PM in London. Use timezone-aware sending when possible.

## Output Format

```markdown
## Send Report: [Campaign Name]

### Status: SENT / PARTIAL / FAILED

### Metrics
- Recipients: {count}
- Delivered: {count} ({rate}%)
- Bounced: {hard} hard, {soft} soft
- Complaints: {count}

### Timing
- Send started: {timestamp}
- Send completed: {timestamp}
- Batches: {count}

### Issues
- {any anomalies or failures}
```
