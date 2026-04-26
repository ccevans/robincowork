# email-sending — Learnings

Capture lessons learned from each run.

1. **Suppression list scrubbing is non-negotiable.** One email to a previously-unsubscribed recipient can trigger a CAN-SPAM complaint and damage domain reputation. Apply the suppression list before every single send.

2. **New sending domains need a warm-up period.** Sending 10,000 emails on day 1 from a new domain triggers spam filters everywhere. Start with 50/day, increase 2x weekly, reach full volume over 3-4 weeks.

3. **Personalization tokens with empty values break trust.** "Hi ," with a trailing comma is worse than "Hi there." Test every token with empty values and verify the fallback renders correctly.

4. **Plain text emails account for 10-15% of opens.** Some email clients, corporate environments, and accessibility tools render plain text only. Always create a plain text version.

5. **Batch sending with monitoring catches problems early.** Sending all at once means a list quality issue affects the entire send. Batching with 10-minute pauses lets you spot bounce spikes before they damage domain reputation.

6. **Cross-campaign frequency caps prevent unsubscribes.** If one campaign sends 3 emails/week and another sends 2, the recipient gets 5 marketing emails/week total. Track frequency across all campaigns, not just within each one.

7. **Hard bounces must be removed immediately.** Every subsequent send to a hard-bounce address further damages domain reputation. Remove them in real-time, not at the end of the campaign.
