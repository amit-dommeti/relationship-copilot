# Current State

Updated December 13, 2026. Scope: Relationship Copilot only.

## Product And Boundaries

- Dark personal workspace: Today, People, Circles, Inbox, Connections, Preferences.
- ZIP/CSV/pasted contacts with preview and stable-identity deduplication; shared-history circles; explainable shortlist; greeting-first drafts; manual reply tracking and calendar reminders.
- Persistent owner-scoped server storage; fictional demo isolated in the browser. Private Site audience is owner-only; the source repository is public.
- US owner, official LinkedIn access only. No live network/inbox sync, scraping, session-cookie access, brokers, or automatic sending. Personal-agent/export assistance requires fresh approval.
- Optional AI drafting is implemented but not live-evaluated. No-key mode is explicitly a local starter. No model/key or integration changes in this iteration.

## Latest Verified Change

The held Preferences safety change now passes its complete release gate. Publication is established separately by the native Site result and matching public GitHub source, not inferred from passing tests.

December 6-13 continuation: reproduced the sent-draft test looking for a newly seeded contact on an unchanged, already-loaded People page. Explicitly reload after seeding. A later full run passed sent-draft safety and person-form retries, then timed out awaiting periodic refresh. The same refresh timeout reproduced in isolation with the page visible and focus outside inputs. Person-creation and circle-draft race checks now use Playwright's controlled clock in separate browser sessions to trigger the 30-second refresh; their network/storage assertions and wait limits are retained. Both focused checks, the build, all 84 unit/integration tests, and the complete Chromium suite pass on final code, including Preferences and desktop/tablet/mobile journeys. Final synthetic Preferences captures were inspected with readable status and no horizontal overflow. Earlier unrelated toast/scroll/retry timeout causes are not claimed solved.

Reproduced a delayed Preferences save replacing newer writing notes with the submitted version. Confirmation now updates only unchanged controls without replacing the form, preserving newer text, focus, and selection. Saving/error status is persistent and readable; retries submit the current values.

- Production build, all 84 automated tests, and focused Chromium checks pass. Covered slow success, duplicate submissions, pending unload/workspace/import guards, reopening, rejection/retry/reload, unrelated search preservation, mocked notification denial, and demo storage failure/retry with no private writes. Three complete-suite attempts did not pass: scrolling to "I sent it", waiting for a reply-error toast to disappear, and waiting for the person form to close after retrying a lost acknowledgement. No page errors were reported; diagnostics retained. The last run passed replies and sent-draft safety before the person-form timeout. No assertion or timeout was weakened, and the causes remain unresolved.
- Periodic refresh does not redraw Preferences, including a refresh begun before navigation. Acknowledged settings survive an older in-flight snapshot; a queued workspace switch rechecks pending settings after draft saving. Demo commits browser storage before changing memory and preserves import receipt metadata.
- Inspected synthetic desktop/mobile captures: readable status, no horizontal overflow. Existing portfolio captures remain representative. No server contract, migration, AI setting, external integration, Site identity, or audience changes.
- Not preference autosave, crash recovery, or cross-device conflict resolution. Explicit navigation can discard unsaved values; other actions that redraw the page retain their prior limits. Saving still submits all preference fields. Publication is verified separately by native Site success and the public GitHub head.

## Previous Pagination Verification

Reproduced an empty People table after archiving the only contact on page three, despite 60 matching contacts remaining. The list now bounds its page index against the current filtered results before slicing rows. It returns to the nearest remaining page rather than restarting a still-valid page or leaving people hidden.

- Production build, all 84 automated tests, focused Chromium checks, and the full desktop/tablet/mobile browser suite pass. New checks cover 61-to-60 and 31-to-30 archive transitions, Undo, result shrink after relationship edits and dismissed imports, search/cursor preservation, and empty-result recovery.
- Inspected synthetic desktop/mobile captures; no horizontal overflow and no layout redesign. Existing portfolio screenshots remain representative.
- No storage, import merge rules, AI settings, LinkedIn access, migrations, or audience changes. This fixes page bounds when rendering; it is not a general data-refresh or concurrent-edit guarantee. Publication is verified separately by native Site success and the public GitHub head.

## Previous Import Verification

Reproduced a slow import completing after dismissal, closing an unrelated person editor and losing its unsaved name. Import completion now closes/navigates only its original still-open dialog. A dismissed import can finish without disturbing another editor's input or focus; errors target the originating preview or a toast when it is gone.

- Capture the confirmed preview and circle before awaiting saves. Lock file/paste/circle/confirmation controls while saving, ignore replacement drops, prevent overlapping imports and private/demo switches, and warn before unload while the import remains pending.
- Failures restore the same preview controls for retry. No new persistent copy of private data, server changes, migrations, AI calls, or account access.
- Production build, all 84 automated tests, focused Chromium regressions, and the complete desktop/tablet/mobile browser suite pass on final source. Synthetic pending-state captures inspected; no overflow or overlap. Independent review found a stale People list and an offscreen pagination focus fallback; both were repaired and covered, with no further finding in the narrow re-review. Publication is established separately by native Site success and the GitHub head.
- Explicit dismissal is not cancellation: an already submitted import may still finish. This is not durable recovery, a new server idempotency guarantee, or general import/edit conflict resolution. A completion after dismissal updates visible People rows in place; other page summaries and filter options update on their next render.

## Previous Keyboard Verification

Contact details support Left/Right arrows with wraparound, Home/End, a single active tab in the Tab sequence, and labeled content panels. Switching tabs retains focus; activating the already selected tab leaves unsaved controls alone. Dialog Tab movement excludes disabled/hidden controls and recovers if focus is lost during redraw. Closing restores the original page opener through replacement dialogs, a matching control after rerender, or the page heading if the opener is gone. Route changes focus their new heading.

Evidence collected:

- Reproduced Enter on Conversation dropping focus outside the contact drawer before the fix. Initial focused Chromium checks pass for tabs/panels, text-field key isolation, input preservation on active-tab activation, focus containment, nested/replaced/missing openers, disabled pending-circle controls, and desktop/mobile focus indicators.
- Production build and all 84 unit/integration tests pass after the repairs. Desktop/mobile focused screenshots were inspected; existing portfolio layouts remain representative.
- Independent review found that capturing the opener after disabling/waiting can remember the wrong control. Reproduced Import opening after a slow draft save and returning to a Search field focused during the wait. Capture the actual trigger before disabling or awaiting, pass it explicitly to dialog helpers, and reject body/nonfocusable return targets. The delayed-opener regression now passes.
- The initial full run caught the native scroll-container focus case in a populated circle. Keep in-dialog native focus, explicitly label/focus the member list, and test scrolling followed by Tab to Cancel during saving. Expanded focused checks pass with eight synthetic contacts instead of an empty list.
- Review also caught offscreen heading focus after changing routes from a scrolled page. Reproduced it and allow heading focus to scroll into view; the dedicated browser regression passes. Independent re-review of the scoped repairs found no further issue.
- All focused keyboard checks, the build, 84 automated tests, and the complete Chromium suite pass on the final application code. Two earlier final-build runs timed out waiting for a periodic circle refresh and a toast dismissal. The circle checks passed in isolation; the complete suite then passed with idle sleep inhibited for the test process, without code, assertion, or timeout changes. The timeout causes remain unresolved. Publication is established separately by native Site success and the GitHub head.
- No server contract, applied migration, Site identity, audience, AI setting, or external integration changes. Tests use synthetic data only.

Pending person, circle, and reminder saves warn before unloading and block workspace switches/import confirmation until settled. Unsaved forms remain tab-memory only, and explicitly closing them still discards unsaved values. This is not form autosave, general conflict resolution, or crash recovery. Older open bundles retain their previous behavior until reloaded.

## Earlier Protections

- Reminder Set/Clear keeps the clicked person/time through draft autosave, preserves newer time and reply input on completion, and retains per-person pending locks. Demo persistence precedes in-memory replacement; calendar downloads do not wait for draft saves.
- Circle details and changed memberships commit together, with untouched checkbox intent and unrelated circles preserved. Failure retains selections; demo persistence precedes in-memory replacement. Membership-only writes preserve draft text and version together. Confirmed creation retains its identity before refresh.
- Person saves preserve newer typing, focus, and selection; confirmations advance only their submitted baseline. Repeat submissions are blocked and delayed completions leave other forms alone. Continued creation updates the confirmed identity and avoids duplicate insertion after refresh.
- Relationship forms submit only changed fields plus unconfirmed retry intent, preserving newer untouched metadata and exact timestamps. Custom check-in rhythms remain selectable. Intentional clears and lost-acknowledgement reverts persist.
- Server PATCH merges only submitted normalized fields into current storage. The optional timestamp guard runs at the write; deleted contacts cannot be recreated by a delayed PATCH. Atomic write acknowledgements keep an older send from receiving another writer's newer draft token.
- Recorded sends clear only matching saved draft versions/text, in the message transaction. Newer and identical-text saves survive. Conversation history preserves drafts by default. The browser does not issue unconditional cleanup writes.
- Draft/reply buffers protect newer input through failures and redraws; retry identities prevent duplicate message history within a retained tab. Late suggestions cannot overwrite newer writing.
- Imports validate the complete payload and commit contacts, circles, history, settings, and receipt in one transaction. Demo restore uses shared preparation and saves browser storage before replacing in-memory state.
- Detailed evidence, earlier test counts, and limitations are preserved in `docs/ITERATION_LOG.md` and `docs/SHIP_CHECKLIST.md`.

## Deployment Context

- App: https://relationship-copilot-amit.amitdommeti.chatgpt.site (address returned by native publication on November 15; existing project identity and owner-private audience retained).
- Public source: https://github.com/amit-dommeti/relationship-copilot
- Existing identity is tracked in `.openai/hosting.json`; never replace it or broaden access without approval.
- Prior confirmed release: People pagination, Site source `f3c518d61be63dea0255d0b9c03864b16da1e426`, GitHub `a94f143a1f6cef54d938fd7824aaacc1b6b4b61c`, identical source tree `13ec6f9bc23903f77ed039d41345c8d13bdd9f94`. This file records the preferences follow-up, not its own publication receipt.
- Open/synchronize and package via the Sites source helper. Use connected GitHub write tools if local push credentials are unavailable. Never put credentials, contact exports, or private data in GitHub.

## Limits And Next Useful Checks

- Preserve local `test-results/dec06-*.png` and `test-results/preferences-pass-*-*.png` diagnostics. The final complete suite passes after test-setup/clock corrections; controlled timing checks ordering, not real-world browser scheduling or notification delivery. No private data is in these fixtures. No live AI or user-outcome evaluation is implied by passing software tests.
- Same-field editing, imports racing with edits, and arbitrary out-of-order UI responses are not general conflict-resolved. The optional timestamp guard is not a unique revision and is not currently supplied by forms.
- Unsaved drafts/replies/forms can be lost on forced shutdown. Unload warnings are not guaranteed by every mobile lifecycle. Retry identities do not survive reloads or devices.
- Demo storage is browser-local, subject to eviction, and not cross-tab conflict-safe. Import, circle, and reminder saves use storage-before-state; other demo actions retain their existing best-effort behavior.
- Chromium checked; other engines, full screen-reader audit, and production D1 load/fault tests remain unverified. Keyboard/markup checks are not a claim of accessibility conformance or assistive-technology validation. Local import tests cover 10,000 contacts, one transactional batch, bounded query count, and injected rollback.
- Preserve browser failure diagnostics. Earlier intermittent toast/autosave timeouts were not reproduced in the previous final passes, but their root cause remains unknown.
- Preference and reminder inputs are not buffered across explicit navigation or another action's redraw. Failures after reopening ask the user to review displayed values. Person/circle creation with a lost acknowledgement can still duplicate on retry; unlike message recording, creation has no retained idempotency key. Same-field edits remain last-write-wins.
- Real-user import and live AI preference/latency evaluation require authorization. No adoption, retention, writing-quality uplift, or production incident reduction is claimed.
