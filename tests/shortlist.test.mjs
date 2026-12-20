import assert from "node:assert/strict";
import test from "node:test";
import { DAY, normalizeContact, recommendations } from "../shared/domain.js";
import { demoState } from "../web/demo.js";
import { explainShortlist, shortlistPage } from "../web/shortlist.js";

test("every eligible suggestion is reachable once, with no changes to the workspace", () => {
  const data = demoState();
  const before = structuredClone(data);
  const ranked = recommendations(data.contacts, data.circles);
  const first = shortlistPage(ranked);
  const second = shortlistPage(ranked, first.next);
  const last = shortlistPage(ranked, second.next);
  assert.equal(first.previous, null);
  assert.equal(first.range, "1–3 of 8 suggestions");
  assert.equal(second.range, "4–6 of 8 suggestions");
  assert.equal(last.range, "7–8 of 8 suggestions");
  assert.deepEqual(
    [first, second, last].flatMap((view) => view.picks),
    ranked,
  );
  assert.deepEqual(shortlistPage(ranked, last.previous), second);
  assert.deepEqual(shortlistPage(ranked, last.next), first);
  assert.deepEqual(data, before);
});

test("the explanation follows the visible group and compares timing across the full list", () => {
  const { contacts, circles } = demoState();
  const ranked = recommendations(contacts, circles);
  const explanations = explainShortlist(ranked, 1);
  assert.deepEqual(
    explanations.map((p) => [p.name, p.timingRank]),
    [
      ["Elena Park", 5],
      ["Marcus Wilson", 4],
      ["Priya Shah", 6],
    ],
  );
  assert.deepEqual(
    explainShortlist(ranked, 2).map((p) => p.timingRank),
    [7, 8],
  );
  assert.deepEqual(explainShortlist(ranked), explainShortlist(ranked, 0));
});

test("removing the last eligible person on a page returns to the preceding group", () => {
  const short = Array.from({ length: 7 }, (_, i) => ({ id: i }));
  const last = shortlistPage(short, 2);
  assert.equal(last.range, "7 of 7 suggestions");
  const after = shortlistPage(short.slice(0, -1), last.page);
  assert.equal(after.range, "4–6 of 6 suggestions");
  assert.equal(after.next, 0);
  assert.equal(after.previous, 0);
  for (const count of [0, 1, 2, 3]) {
    const view = shortlistPage(short.slice(0, count), 99);
    assert.equal(view.picks.length, count);
    assert.equal(view.page, 0);
    assert.equal(view.next, null);
    assert.equal(view.previous, null);
  }
});

test("later groups respect snoozes, reply state, recent conversations and archives", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const contacts = [
    ...Array.from({ length: 6 }, (_, i) => ({ name: "Friend " + i })),
    { name: "Jules", snoozedUntil: new Date(now + DAY).toISOString() },
    { name: "Kit", needsReply: true },
    { name: "Lou", archived: true },
    { name: "Robin", lastContactAt: new Date(now - DAY).toISOString() },
  ].map(normalizeContact);
  const ranked = recommendations(contacts, [], now);
  assert.deepEqual(
    shortlistPage(ranked, 1).picks.map((p) => p.contact.name),
    ["Friend 3", "Friend 4", "Friend 5"],
  );
  assert.equal(shortlistPage(ranked, 1).next, 0);
});
