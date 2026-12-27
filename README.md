# Relationship Copilot

I kept putting off messages to former teammates. Choosing whom to write to and finding a natural opening took more effort than sending the message. I built a weekly shortlist that shows three people at a time, a memory of what we did together, and a private place to draft.

**[Browse the shortlist](https://amit-dommeti.github.io/relationship-copilot/shortlist/)** · **[Try the draft check](https://amit-dommeti.github.io/relationship-copilot/?tour=1)** · [Explore the demo](https://amit-dommeti.github.io/relationship-copilot/) · [Two-minute tour](docs/DEMO_SCRIPT.md) · [Case study](docs/CASE_STUDY.md) · [Run locally](#run-locally) · [Architecture](docs/architecture-diagrams.md) · [Changelog](CHANGELOG.md)

[![Today shows three suggested check-ins alongside conversations that need a reply](docs/images/demo.jpg)](https://amit-dommeti.github.io/relationship-copilot/)

**Start with Maya.** [Open a draft meant for Maya that greets Ari](https://amit-dommeti.github.io/relationship-copilot/?tour=1). Choose **Apply sample fix** or edit it yourself. **Back to demo** returns to ten fictional contacts. No account or upload is needed. The example never saves or sends a message.

**Why these people?** The [standalone shortlist](https://amit-dommeti.github.io/relationship-copilot/shortlist/) shows eight fictional suggestions in groups of three. Choose **More people** to jump to the next group and its visible range, then open a ranking explanation and see who would move up on timing alone. This [read-only example](shortlist/index.html) uses a simplified scoring rule and runs without scripts, uploads or storage.

## Two decisions you can try

| Why is Ari ahead of Jordan? | What if I paste the wrong draft? |
| --- | --- |
| [![Shortlist explanation with a timing-only comparison for each person](docs/images/suggestions.jpg)](docs/images/suggestions.jpg) | [![Maya’s composer catches a greeting for Ari and a placeholder before copying](docs/images/draft-review.jpg)](docs/images/draft-review.jpg) |
| Jordan is further past the intended check-in date. Ari’s star changes the order. The question mark on **Today** shows how each person would rank on timing alone. | [Maya’s sample](https://amit-dommeti.github.io/relationship-copilot/?tour=1) catches a mismatched greeting and an unfinished placeholder. Change one at a time to see the warnings respond. The same checks also flag eight consecutive words copied from a saved note. |

The screenshots use fictional contacts. The [regular composer](assets/screenshots/v2/04-composer.png) offers a local starter. Sending is always manual. **I sent it** records a message in your history.

## Run locally

Use Node.js 22.13 or newer. Node 24 is recommended.

```sh
git clone https://github.com/amit-dommeti/relationship-copilot.git
cd relationship-copilot
npm ci
npm run dev
```

Open the [fictional demo](http://localhost:4173/?demo=1) in a fresh browser profile. No account or API key is required. Demo edits stay in that browser. The [personal workspace](http://localhost:4173/) uses `data/copilot.sqlite` by default. Set `PORT` to change the port.

## How the product changed

| What got in the way | What changed | Evidence |
| --- | --- | --- |
| Getting contacts into the first prototype took too much work. | Preview a LinkedIn export directly from ZIP or CSV. Preserve notes when profile URLs or emails match on reimport. | [Import](assets/screenshots/v2/06-import.png) · [Sample CSV](assets/demo-data/linkedin-connections-sample.csv) |
| A current employer can hide the history you actually share. | A circle keeps the old team together after people change companies. | [Circles](assets/screenshots/v2/03-circles.png) |
| Earlier drafts could repeat private notes verbatim. | Separate context from message text and check for copied passages in the browser. | [Prompt design](MESSAGE_STYLE_PROMPT.md) · [Draft checks](web/draft-check.js) |
| A late suggestion could replace a better sentence I had already typed. | Invalidate stale responses per person. Keep unsaved text available through retries in the same tab. | [Recovery](assets/screenshots/v2/08-draft-recovery.png) · [Race tests](tests/draft-generation-browser.mjs) |

[See the reply queue](assets/screenshots/v2/05-inbox.png) · [Mobile view](assets/screenshots/v2/07-mobile.png) · [More screenshots](docs/SCREENSHOTS.md) · [Iteration log](docs/ITERATION_LOG.md)

## Where the data goes in the personal app

- **LinkedIn** supplies an export snapshot. Only `Connections.csv` is extracted from the ZIP in the browser. You review the contacts before saving. There is no live inbox sync, scraping or automated outreach. [Import guide](docs/LINKEDIN_ACCESS.md)
- **Ranking and draft checks** run locally. The checks are hints. Nicknames can trigger warnings and paraphrases can pass unnoticed. Normal draft autosave still applies.
- **Optional AI drafting** sends the chosen person’s name, role, memory, reason to reconnect, relevant circle context, writing preferences, intent and up to eight recent saved messages to OpenAI when requested. Store `OPENAI_API_KEY` privately and customize `OPENAI_MODEL` if needed. Without a key, the app labels starter text. Provider errors surface explicitly. [Configuration](.env.example) · [Evaluation plan](docs/AI_EVALUATION.md)

Keep personal exports, backups, databases and keys out of Git. Use the [private deployment and backup guide](docs/DEPLOYMENT.md) for hosted access.

## Engineering notes

[![Tests](https://github.com/amit-dommeti/relationship-copilot/actions/workflows/test.yml/badge.svg)](https://github.com/amit-dommeti/relationship-copilot/actions/workflows/test.yml)

The browser uses vanilla JavaScript and semantic HTML. Node and Cloudflare Workers share a [request handler](server/api.js) and [persistence layer](server/store.js) for SQLite or D1. [Shared rules](shared/) keep demo and server imports consistent.

```sh
npm test
npm run build
npm run build:demo
npx playwright install chromium
npm run test:browser
```

The [shortlist](shortlist/) is a separate static demo. Serve its HTML unchanged at the same path. The full workspace has its own build and deployment instructions. Keep personal records and server configuration out of the public site.

[Architecture](docs/ARCHITECTURE.md) · [Product brief](PROJECT_OS.md) · [Implementation history](CURRENT_STATE.md) · [Release checks](docs/SHIP_CHECKLIST.md) · [Roadmap](docs/ROADMAP.md)

**What I want to learn**

Can I import my network and send three messages I feel good about in a week? The tests cover product behavior. Real-world retention, writing quality and outreach outcomes remain unmeasured.
