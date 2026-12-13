# Interview Notes

## A Defensible Build Story

"I started from my own avoidance of reaching out to old coworkers. The first prototype had two practical failures: importing LinkedIn data was too much work, and its drafts sounded assembled from notes. I redesigned the workflow around a small shortlist, shared-history circles, and a reply queue, then added direct archive import and durable storage."

## Judgment To Highlight

- **User empathy:** reduced the blank-page moment without turning outreach into a sales quota.
- **Platform constraints:** verified the US access limitation and declined to label profile login as network integration.
- **Trust:** demo isolation, per-owner storage, narrow AI context, manual sending.
- **Execution:** real browser captures and automated tests across screen sizes; portable hosting path.
- **Learning honesty:** the build is tested; user retention, writing preference, and live integration are not validated.

## Reliability Iteration: Only Changed Fields Are Writes

"A storage fix was not enough. The editor still sent every visible field, so changing a note could undo another window's company update or round an exact conversation time to midnight. I reproduced that through the real form, captured its opening values, and sent only intentional changes. I kept new-person creation complete and tested clearing values as well as preserving them. The boundary remains explicit: this is not a collaborative same-field merge."

## Reliability Iteration: Two Successful Saves Can Still Lose Work

"I reproduced two overlapping saves that both reported success, while a reminder update silently restored old relationship notes. The problem was saving a whole contact assembled from an earlier read. I changed the storage operation to merge only submitted fields into the current record, then tested a new reply and a deletion arriving between the read and write. I kept the guarantee narrow: unrelated fields survive, but same-field edits and full imports still need a separate conflict strategy."

Evidence: controlled failing-before/fixed-after API regressions, normalization and ownership tests, failure preservation checks, and an independent review that caught a draft-token acknowledgement race before release. The follow-up regression verifies the write returns its own snapshot, so an older send cannot clear a newer identical-text draft. This demonstrates data-safety judgment, not a measured production incident reduction or universal multi-device collaboration.

## Reliability Iteration: Draft Recovery

"I tested the moment a save fails, not just the successful writing flow. A rejected save blocked Copy message and could label an unsaved draft as saved when reopened. I separated reading and copying from persistence, retained the newest edit until acknowledged, and added explicit retry. I proved the original failure with a browser regression, then verified recovery and slow-response ordering. The tradeoff is deliberate: no new private browser cache, so unsaved text still requires an open tab."

Evidence: five focused save-queue tests plus browser outage/retry/reload checks. This demonstrates engineering judgment, not a measured reduction in user abandonment.

## Reliability Iteration: Your Edits Win

"A generated suggestion should not have more authority than the person writing. I reproduced a delayed response overwriting a newer saved message, then gave each request a contact and workspace lifetime. New edits invalidate the suggestion, and navigation cannot create duplicate work or carry old results into a new workspace. I chose to discard stale suggestions rather than attempt a surprising automatic merge. The evidence is controlled timing tests, not better model writing or measured user impact."

## Reliability Iteration: An Error Must Mean No Partial Import

"A file preview is not enough to make an import safe. I reproduced a backup reporting failure after it had already changed a contact. I moved validation ahead of all writes, made the restore one all-or-nothing transaction, and tested a failure after the final planned write. I also checked the file-picker experience: rejecting a new file must remove the old file's confirmation. The decision prioritized trust and recoverability over adding another feature."

Evidence: a failing-before/fixed-after regression, rollback and identity tests, a synthetic 10,000-contact local test, and browser rejection/retry checks. No production data-loss rate or user trust uplift was measured.

## Reliability Iteration: Protect The Work Between Saves

"I tested a natural sequence: paste a reply, then set a reminder before saving it. The reminder worked, but its screen update erased the reply. I separated the unsaved entry from the displayed form and kept it attached to the right person. Then I tested slow saves, new typing, duplicate clicks, and switching between people. I chose tab-only recovery to avoid adding another persistent copy of private conversations, and documented the crash-recovery and ambiguous-retry limits."

Evidence: a failing-before/fixed-after browser test, six focused buffer tests, and synthetic failure/timing checks. No reduction in real-world message loss has been measured.

## Reliability Iteration: A Failed Confirmation Is Not A Failed Save

"Disabling double-clicks did not cover the harder case: the server saved a reply, but the confirmation was lost. I reproduced duplicate history on retry, then gave each recording a reusable identity. I tested not just duplicates, but whether an old retry could reset a newer reminder or reply decision. I also kept intentional repeated messages possible and documented that the protection depends on retaining the same identity in the current tab."

Evidence: a failing-before/fixed-after API regression, transaction/concurrency tests, and browser fault injection after actual local writes. No live LinkedIn delivery or measured production incident reduction is claimed.

## Reliability Iteration: A Completed Action Is Not Permission To Erase New Work

"I tested what happens after clicking 'I sent it' and immediately starting another thought. A slow completion erased the newer saved draft. I made the action remember the exact person and edit that were clicked, then tested both delayed recording and delayed cleanup. The completion now leaves newer writing and other conversations alone. I kept the scope to same-tab behavior and documented the remaining shutdown and cross-device limits."

Evidence: a failing-before/fixed-after browser regression, an edit-revision unit test, and controlled local timing/failure checks. This is a verified application behavior, not measured retention or AI writing-quality improvement.

## Reliability Iteration: The Demo Must Keep The Same Promise

"I tested restoring a full backup in the demo and found that its success message hid missing conversation history and preferences. I reused the real workspace's import rules so the demo could be a trustworthy rehearsal, then tested rejection and browser-storage failure. I made the destination explicit and kept the real workspace untouched. The tradeoff is that demo data is still browser-local, not a second cloud backup."

Evidence: a failing-before/fixed-after browser restore, direct parity tests against local server storage, and simulated quota-failure/retry checks. No increase in adoption or successful real-user imports was measured.

## Move Safety To The Durable Write

"The first fix preserved newer writing by saving it again after recording a sent message. That still depended on the browser staying alive. I reproduced the remaining loss directly in storage, then made clearing the draft conditional on its saved version and exact text, in the same transaction as the message. Separate conversation-history entries now leave drafts alone. I chose an opaque version instead of text comparison alone because changing text and changing it back is still a newer edit."

Evidence: local storage reproducer, version/identity/rollback tests, and retry-guard tests. This is a narrower durability guarantee, not general collaborative editing or a measured improvement in user trust.

## Reliability Iteration: Save Is A Snapshot, Not The End Of Editing

"I reproduced a slow relationship save deleting the next sentence the user typed. I made confirmation acknowledge only the clicked snapshot, keep newer work in place, and leave a different open editor alone. I also tested continuing to type while adding a new person: the next save must update that identity, not create another contact. Independent review found a refresh arriving before creation confirmation could duplicate the displayed person, so I reproduced and fixed that ordering too."

Evidence: controlled local browser timing tests, including before/after failures and a delayed acknowledgement after a real temporary-storage write. This is an application reliability improvement, not measured user retention or AI quality. Deliberate scope limits include circle forms, forced shutdown, and lost-confirmation creation retries.

## Reliability Iteration: A Circle Is One User Action

"The user thinks Save circle is one action, but it was a sequence of unrelated writes. I reproduced a failure leaving a named circle without its selected coworker, then made the details and membership commit together. I used checkbox changes rather than replacing every person's circle list, so a stale editor could not erase a different shared chapter. I tested failure after all planned writes, not just before the request, and carried the same all-or-nothing behavior into the demo."

Evidence: before/after browser regression, local rollback and boundary tests, a synthetic 10,000-member transaction, and independent review of the draft-version interaction. Scope limits remain explicit: no hosted load test, real-user impact measurement, general conflict resolution, or idempotent creation retry after a lost acknowledgement.

## Reliability Iteration: Follow-Through Must Keep Its Context

"I reproduced a reminder save overwriting the next time I entered. I tied the operation to the clicked person and time, then made its confirmation update only those controls. I tested switching people while draft saving was still pending, because disabling one button doesn't preserve the intent of a delayed action. I also kept calendar download independent of saves: reading a reminder should not require a working save service."

Evidence: controlled before/after Chromium checks, failure/retry tests, demo storage failures, and desktop/mobile status review. This is a narrow application timing improvement, not measured follow-through, notification delivery, real-time LinkedIn access, or crash recovery.

## Accessibility Iteration: Keep The User's Place

"I tested the choose-person-to-reply journey without a mouse and reproduced losing focus on a tab change. I connected each tab to its panel and made navigation predictable. Review found another timing problem: a dialog waiting for a draft save remembered whichever field was focused later, rather than the button the user activated. I reproduced that and moved the capture to the beginning of the interaction. The lesson was that accessibility has to survive slow operations and screen updates, not just a static layout."

Evidence: before/after local keyboard regressions, synthetic pending-save checks, independent code review, and desktop/mobile focus captures. No screen-reader audit, conformance certification, or measured user impact is claimed.

## Don't Overclaim

Preferences example: a controlled slow save reproduced losing newer writing-style notes. Updating only unchanged fields keeps confirmation separate from ongoing editing. Tests cover a failed save, reopening, an older refresh, and demo storage failure, not just the happy path. Protecting a user's voice configuration is not evidence that the generated messages improved; live AI quality and real-user outcomes remain unmeasured.

Pagination example: a local test reproduced remaining contacts appearing to vanish after archiving the last row on the last page. The fix preserves a valid current page and moves back only when necessary. Testing Undo and import-driven search changes checked the same rule across different user actions. Evidence is synthetic browser behavior, not measured retention or user research.

Import lifecycle example: a delayed import was reproduced closing an unrelated editor and discarding unsaved typing. The bounded fix ties completion to its originating dialog and blocks competing imports/workspace changes while it is pending. Review caught the resulting stale People list; refresh just the results while retaining the surrounding controls and editor. Synthetic checks cover failure/retry as well as success. Closing a dialog does not cancel a server operation. This is observed local behavior, not measured user impact or general crash recovery.

No fabricated PM experiments, launch cohorts, conversion lift, model-quality wins, or production LinkedIn sync. Historical v0 labels represent feature milestones, not seven validated releases.
