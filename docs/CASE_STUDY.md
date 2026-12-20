# Designing for the message I kept putting off

[Try it](https://amit-dommeti.github.io/relationship-copilot/) · [Follow the tour](DEMO_SCRIPT.md) · [Explore the code](../README.md)

I could remember my old team as a group. Picking one person to write to, finding the right detail and deciding how much to say were harder. My first prototype exposed two more problems. Importing contacts took too much preparation, and a draft turned a private third-person note into outgoing prose.

I treated those experiences as design inputs for a personal product. I still need to test whether other people have the same problem.

## The first five minutes

The opening screen asks for one small decision. Pick a person from three suggestions, or respond to someone already waiting. A weekly intention of three check-ins is adjustable. The shortlist stays at three even when the intention changes.

[![A small outreach queue, a weekly goal and replies that need attention](../assets/screenshots/v2/01-today.png)](../assets/screenshots/v2/01-today.png)

I kept the official LinkedIn export path separate. A person can start with one manual entry or preview the ZIP. The browser extracts only the connections CSV. On reimport, stable identifiers such as a profile URL or email can refresh job information while preserving notes, drafts and circles. Name matching alone risks merging two different people.

The cost is visible. Changes on LinkedIn take another import. Replies need manual entry. That limits how current the queue can be. [Import implementation](../shared/import.js) · [Access decisions](LINKEDIN_ACCESS.md)

## A ranking you can disagree with

Circles capture how people met. Someone who moved from Square to Stripe can still belong to the old Square crew. The shortlist excludes archived contacts, people who are snoozed, anyone needing a reply and people contacted within the past week.

For everyone else, timing contributes 40 points at the chosen check-in interval and tops out at 55. An unknown date starts at 30. A personal note adds 18, a reason to reconnect adds 12, a close-connection star adds 12 and a circle with a memory adds 8. The weights are product choices. They have no statistical interpretation.

| Fresh demo | Days since contact / rhythm | Timing | Context | Total | Timing rank | Current rank |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Maya | 94 / 60 | 55.0 | 50 | 105.0 | 1 | 1 |
| Ari | 76 / 60 | 50.7 | 38 | 88.7 | 3 | 2 |
| Jordan | 123 / 90 | 54.7 | 26 | 80.7 | 2 | 3 |

Ari and Jordan both have personal and circle memories. Ari’s star adds 12 points, overcoming a four-point difference in timing. The interface shows the signals and the alternative order. It leaves the arithmetic here for anyone who wants to reproduce it.

**Tradeoff.** People with fuller notes can crowd out quieter connections. To test that risk, I would compare which names users skip across the two orders and ask about omitted people. [Ranking rules](../shared/domain.js) · [Comparison](../web/shortlist.js) · [Executable examples](../tests/review.test.mjs)

## A second chance to catch a mistake

The app offers local starter text. In a configured personal workspace, optional AI drafting sees selected context for one person after a request. The prompt asks for a brief greeting and at most one specific memory. All messages still need review.

A browser check looks for a mismatched first name in a simple greeting, common placeholders and eight consecutive words shared with a personal note, reason or circle memory. It never adds the note to the warning or edits the message. A nickname may trip the rule. A sensitive paraphrase may pass. Keeping the checks advisory lets the writer make the final call.

[![Advisory checks on a deliberately flawed draft](images/draft-review.jpg)](images/draft-review.jpg)

The same principle applies after writing. A response that arrives late must leave newer typing alone. A retry after lost confirmation should record one message. Removing a circle membership should leave a usable array even after the final membership disappears.

- [Draft request ownership](../web/draft-jobs.js) and [late-response tests](../tests/draft-generation-browser.mjs)
- [Retry identity](../web/message-recorder.js) and [message tests](../tests/message-retry.test.mjs)
- [Transactional circle changes](../server/store.js) and [removal and re-add tests](../tests/circle-save.test.mjs)

## How I would decide what to build next

Run one real export import in the personal workspace, then try three thoughtful check-ins over one week. Count unique people contacted using manually recorded sends. Log where I stopped, whether the suggestion fit, whether the draft needed a full rewrite and whether a reminder led to a reply.

If importing stalls, improve onboarding. If the wrong people keep surfacing, revisit ranking. If the suggestions are useful but the prose feels wrong, compare starter and model drafts blind using [the evaluation plan](AI_EVALUATION.md).

The existing evidence covers implementation and synthetic examples. A real-account import, live writing evaluation, adoption and retention remain unverified. [Iteration history](ITERATION_LOG.md)
