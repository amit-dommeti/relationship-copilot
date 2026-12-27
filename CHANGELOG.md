# Relationship Copilot changelog

## 2026-12-27

- **Land on the next group.** Shortlist paging brings the next group’s suggestion range into view. Keyboard focus has a visible indicator, and each group is named by its range for screen readers. In the [standalone shortlist](https://amit-dommeti.github.io/relationship-copilot/shortlist/), tab to **More people**, press Enter and open the first ranking explanation.

## 2026-12-20

- **Browse beyond the first three.** Added paging to the source app so looking further down the list no longer requires snoozing someone. The [standalone demo](https://amit-dommeti.github.io/relationship-copilot/shortlist/) uses eight fictional people and a simplified scoring example to show how favorites change the order. [Source app screenshot](docs/images/browse-suggestions.jpg)
- **Explain the shortlist.** Added a timing-only comparison, local checks for draft mistakes and a separate public demo with fictional contacts. [`bfddad17`](https://github.com/amit-dommeti/relationship-copilot/commit/bfddad17e22556990a1a7445cc956f15bee989dc)
- **Practice a correction.** Added a [sample draft](https://amit-dommeti.github.io/relationship-copilot/?tour=1) with a mismatched greeting and an unfinished invitation. Each correction clears its own warning. [`c7eb8c70`](https://github.com/amit-dommeti/relationship-copilot/commit/c7eb8c70f91fa2ae0e77e6a0d0ec0a397dfa6bed)

## 2026-12-13

- A slow save in Preferences now preserves edits made while the request was in flight. Added checks for a refresh arriving during the edit. [`1a6b4c9a`](https://github.com/amit-dommeti/relationship-copilot/commit/1a6b4c9a3261ea49710e776a48d615cf1ddad7be)

## 2026-11-15

- Fixed a disappearing results page. Archiving the last person on page three now returns the reader to a valid page with the remaining matches. [`a94f143a`](https://github.com/amit-dommeti/relationship-copilot/commit/a94f143a1f6cef54d938fd7824aaacc1b6b4b61c)

## 2026-11-01

- A delayed import can finish after its preview closes. Its completion now leaves an unrelated editor and its keyboard focus intact. [`a3fc8c2e`](https://github.com/amit-dommeti/relationship-copilot/commit/a3fc8c2ef760054439ca16a91bbb9d041493952d)

## 2026-10-19

- Improved keyboard navigation and focus restoration when dialogs update asynchronously. [`584f399a`](https://github.com/amit-dommeti/relationship-copilot/commit/584f399adf12b037faae8258ce177f1bbf354e63)

## 2026-10-12

- Saved circles and their memberships together so a partial update cannot leave the group out of sync. [`92d1e7cf`](https://github.com/amit-dommeti/relationship-copilot/commit/92d1e7cf59fccef0c230b8e832778b99c6fdafe5)
- Preserved reminder choices across delayed saves and retries. [`14f08eab`](https://github.com/amit-dommeti/relationship-copilot/commit/14f08eab0b6a772ac4e7a6d5e5a0cc3a55389fa4)

## 2026-10-11

- Added a preview for restoring demo backups and checks for safe persistence. [`97a289ab`](https://github.com/amit-dommeti/relationship-copilot/commit/97a289abd5115372bea682b35f6a5fb4af7ac42c)
- Recording a sent message now protects a newer saved draft. [`c1186a85`](https://github.com/amit-dommeti/relationship-copilot/commit/c1186a85e3b36feedf132ac25598f4850ec44bff)

## 2026-10-10

- Late suggestions now leave newer typing alone. [`46b4d9b2`](https://github.com/amit-dommeti/relationship-copilot/commit/46b4d9b269272a8b07a30d10be98a1866ae916ea)
- Retrying a message record after a lost confirmation now records the action once. [`43e8f7b1`](https://github.com/amit-dommeti/relationship-copilot/commit/43e8f7b15b3c63b9ba4afd181d430c00da9c94d4)

## 2026-10-09

- Published the working personal workspace with contact import, shared circles and a place to track replies. [`9077d2c0`](https://github.com/amit-dommeti/relationship-copilot/commit/9077d2c054f55163256d4d46e1c8063e98365066)

## 2026-06-08

- Published the initial project walkthrough and screenshot assets. [`6bc13d6d`](https://github.com/amit-dommeti/relationship-copilot/commit/6bc13d6d9915cb483809332474f5277291832d40) [`6e1f2e24`](https://github.com/amit-dommeti/relationship-copilot/commit/6e1f2e2453adc908f1f7e706f9c7129495e707db)

## Decisions behind the workflow

**Make the order debatable.** A timing-only shortlist would put Jordan ahead of Ari. In the sample, a star changes their order. Showing both rankings lets the writer decide which signal matters this week.

**Keep notes separate from outgoing text.** A draft could lift a private memory word for word. The composer flags eight consecutive matching words without exposing the note in the warning. The writer can keep the text, revise it or start again. Sending stays manual.

[Read the case study](docs/CASE_STUDY.md) · [Inspect the detailed iteration log](docs/ITERATION_LOG.md)
