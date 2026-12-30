# Ruleta · UI and UX board

[Roadmap](ROADMAP.md) · [How to run a review](VISUAL-QA.md) · [Earlier review](BLIND-REVIEW.md) · [Second review](REVIEW-ROUND-2.md)

Pick the highest priority shared problem. Check its surrounding journey and any other page using the same control. Keep the good parts. The goal is a clearer learner decision with no loss of access or credit.

**Open** means an observed problem. **Check** needs judgment first. **Doing** and **Verify** keep work in progress visible. Record version, proof and a brief reason before marking **Fixed** or **Keep**. **Recheck** means a previously fixed signal returned. A missing screenshot or a quiet partial run never closes a row. Keep IDs stable. A route is a reproducible screenshot name without the width. A dash in Signals means the problem needs a person to judge it.

[Interaction inventory by screen](UI-ACTIONS.md) · UX19–22 are coverage gaps to investigate. A gap alone does not establish a defect. Use the full inventory to select the next batch. Group repeated cases here by learner decision. Keep hidden controls such as the disabled Apple provider outside the queue until their feature is enabled.

## Work queue

| ID | Priority | State | Page | System | Routes | What to change or check | Signals | Evidence |
|---|---|---|---|---|---|---|---|---|
| UX01 | P1 | Open | Home | onboarding | new-first-visit new-local-start | Give a first-time learner one clear start. Preserve the café trial, skip, replay and the returning learner’s one-tap resume. | two-starts dense | 1.93 · both widths |
| UX02 | P1 | Open | Shared link and settings | account | new-shared-link new-account offline-offline-account offline-offline-response | Put orientation and local practice beside the account decision. Verify a guest can start, save locally and find recovery. | orientation account-clutter long | 1.93 · shared link |
| UX03 | P1 | Open | Offline account | recovery | offline-offline-account offline-offline-response | Explain loss of connectivity before sign-in. Keep local practice and retry obvious. Recover online without replacing progress. | offline-login | 1.93 · both widths |
| UX04 | P1 | Open | Mes mots | library | returning-filtered-list mastered-long-library | Make more entries accessible above the fold. Keep sticky filters and the scroll anchor after an edit. | first-word dense long | 1.93 · first item at 75% on narrow screen |
| UX05 | P1 | Open | Map and unit | progress | returning-unit mastered-completed-unit | Reconcile Tous, the start tier and seen versus Bronze totals. Verify both a partial and a mastered theme. | tier dense | 1.93 · both widths |
| UX06 | P2 | Open | Verbs | verbs | intermediate-verbs intermediate-tense | Distinguish continuing the next tense from selecting all regular families. Merge only if the destinations match. | regular dense | 1.93 · independent review |
| UX07 | P2 | Open | Parler | speech | intermediate-speak | Distinguish the question grammar drill from the similarly named conversation. Check both destinations and Back. | similar dense | 1.93 · both widths |
| UX08 | P2 | Check | Activities | navigation | intermediate-activities | Compare the two practice starts and the old plaza. Preserve deliberate custom practice and access to all situations. | many-starts | 1.93 |
| UX09 | P2 | Check | Map and custom practice | units | returning-map returning-custom | Check competing primary actions and nested sheets. Back should return to the right unit. | primary stacked | 1.93 |
| UX10 | P2 | Check | Calendar | calendar | returning-calendar ahead-early-calendar returning-edit | Check date to lesson and back for planned, completed and early work. Use the unit artwork and state where a valid unit link exists. Keep editing deliberate. | stacked editor | 1.93 |
| UX11 | P2 | Check | Situations | speech | intermediate-situations intermediate-conversation | Test the small category targets and returning from a conversation. | touch stacked dense | 1.93 |
| UX12 | P2 | Check | Rules | grammar | intermediate-grammar intermediate-challenge | Time the path to a mixed drill. Keep a specific grammar topic easy to find. | dense long taps | 1.93 |
| UX13 | P3 | Check | Mots | vocabulary | returning-choices | Check discoverability of custom choices without crowding the three main actions. | dense | 1.93 |
| UX14 | P2 | Check | Offline settings | recovery | offline-offline-status | Separate the download state from voice and file troubleshooting. Keep the Pixel fallback reachable. | long | 1.93 |
| UX15 | P2 | Check | Settings | settings | new-settings new-settings-files | Review default preferences for necessity, duplicate controls and how quickly someone can reach backup. | - | 1.93 · learner feedback |
| UX16 | P2 | Verify | Corrections | corrections | mistake-feedback mistake-results mistake-review mistake-subject | Confirm the tip, proposed rating and next saved exercise make sense on a phone. | - | 1.93 · automated pass, device open |
| UX17 | P2 | Verify | Home and schedule | calendar | behind-overdue ahead-early-home | Check a late lesson and bonus practice on a phone. Ensure the label predicts the destination. | - | 1.93 · automated pass, device open |
| UX18 | P2 | Open | Parler and Situations | speech | intermediate-speak intermediate-situations | Closing the dialogue chooser reveals a unit the learner did not visit. Compare a single return to the originating directory with keeping the lobby only when explicitly opened. Preserve the selected filter, position and direct unit entry. | - | 1.93 · Les pronoms sujets, two exits in the navigation probe |
| UX19 | P2 | Check | Mes mots, unit and dictionary | library | returning-lexicon returning-filtered-list mastered-long-library | Expand, rate and undo the same word through all three entry points. Check a repeated label, two senses, pinned filters and return position. Sample one row per behavior before trying every variant. | - | 1.93 · interaction gaps in lexicon, free-book and topic-hub |
| UX20 | P2 | Check | Verb drill and chooser | verbs | intermediate-verbs intermediate-tense | Test untried tense and person choices across regular and irregular families. Verify which forms actually appear and that Cancel restores the prior selection. | - | 1.93 · 98 untried drill groups |
| UX21 | P2 | Check | Mots and custom practice | vocabulary | returning-choices returning-recall returning-quiz | Compare a custom topic and a suggested one. Verify changing the selected group affects the lesson, preserves scope on retry and returns to the original choice. | - | 1.93 · 83 word-start and 64 free-round groups to try |
| UX22 | P2 | Check | In-session preferences | settings | returning-preferences new-settings | Repeat the pace, mix and undo checks inside an active lesson. Confirm changes persist across both settings screens without advancing the paused question. | - | 1.93 · 49 quick-settings gaps, main settings tested |
