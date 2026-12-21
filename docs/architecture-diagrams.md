# Relationship Copilot architecture

**Who should I write to, and what should I check before sending?** The browser ranks contacts and flags draft mistakes. Saving a real conversation requires the personal workspace. The person using the app sends the message themselves.

[Try the draft check](https://amit-dommeti.github.io/relationship-copilot/?tour=1) · [Implementation notes](ARCHITECTURE.md) · [Project overview](../README.md)

## Public demo on GitHub Pages

```mermaid
flowchart TD
    Pages["Static demo bundle"] --> Sample["Fictional contacts in memory"]
    Sample --> Rank["Filter and rank contacts"]
    Rank --> Picks["Three suggestions at a time"]
    Rank --> Why["Compare with timing alone"]
    Picks --> Editor["Draft for one person"]
    Pages --> Tour["Isolated sample draft for Maya"]
    Tour --> Check["Check greeting, placeholders and copied notes"]
    Editor --> Check
    classDef input fill:#e5efff,stroke:#436999,color:#153453
    classDef result fill:#e0f5ea,stroke:#35745b,color:#153f30
    class Pages,Sample,Tour input
    class Check,Why result
```

The [ranking function](../shared/domain.js) returns its scoring factors with each suggestion. The [shortlist](../web/shortlist.js) uses those factors to show how the order changes if only timing counts. Browsing a page leaves everyone's reminders alone.

The [tour](../web/draft-tour.js) creates a fresh fictional recipient and reuses the [composer checks](../web/draft-check.js) without autosave. The [demo build](../scripts/build-demo.mjs) checks for network calls, browser storage and file inputs in the bundle. Refreshing resets the interactive demo. The [standalone shortlist](../shortlist/index.html) is a separate, read-only HTML walkthrough.

## Personal workspace

```mermaid
flowchart TD
    Archive["LinkedIn ZIP or CSV"] --> Preview["Browser parses and previews contacts"]
    Preview -->|Confirmed records| Api["Shared API with owner checks"]
    Client["Browser workspace"] -->|Edits or draft request| Api
    Api -->|State or draft options| Client
    Api --> Store["Owner-scoped store"]
    Store -->|Node| Local[("SQLite")]
    Store -->|Cloudflare Worker| Hosted[("D1")]
    Api -->|Draft requested| Draft["Draft service"]
    Draft -->|No key| Starter["Local starter text"]
    Draft -->|Key configured| Model["OpenAI Responses API"]
    classDef browser fill:#e5efff,stroke:#436999,color:#153453
    classDef data fill:#e0f5ea,stroke:#35745b,color:#153f30
    classDef external fill:#fff0d6,stroke:#a77027,color:#633a0b
    class Preview,Client browser
    class Store,Local,Hosted data
    class Model external
```

- **Import.** The [browser parser](../shared/import.js) extracts the connections file. The [API](../server/api.js) receives reviewed records. The [store](../server/store.js) validates the import and merges matches under the current owner.
- **Storage.** [Node](../server/node.mjs) binds to loopback for development and uses password sessions in production. The [Worker](../server/worker.js) relies on identity from its hosting platform. Both use the same API. Each deployment uses one database.
- **Drafting.** An explicit request with a configured key sends the chosen contact's name, role, memory, reason, relevant circle context, writing preferences, intent and up to eight recent messages to [OpenAI](../server/ai.js). A provider error surfaces in the editor. [Per-contact jobs](../web/draft-jobs.js) discard stale suggestions after a newer edit.
- **Sending.** The user reviews and sends outside the app. **I sent it** records history and updates conversation state together.

## Verify

From the repository root after `npm ci`, run `npm test` and `npm run build:demo`. Start with the [ranking and review tests](../tests/review.test.mjs), [draft race tests](../tests/draft-jobs.test.mjs) and [import checks](../tests/import-safety.test.mjs).
