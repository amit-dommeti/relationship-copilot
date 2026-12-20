import test from "node:test";
import assert from "node:assert/strict";
import { recommendations, normalizeContact, DAY } from "../shared/domain.js";
import { demoState } from "../web/demo.js";
import { draftChecks } from "../web/draft-check.js";
import { explainShortlist } from "../web/shortlist.js";

const person = {
  name: "Maya Patel",
  memory: "We cleaned up the customer onboarding flow together last year.",
  reason: "Ask how the new team handled its first launch.",
};

test("a stale greeting and a template gap receive two separate hints", () => {
  const flags = draftChecks("Hi Ari, how is [project] going?", person);
  assert.equal(flags.length, 2);
  assert.match(flags[0], /greeting/);
  assert.match(flags[1], /placeholder/);
  for (const text of [
    "Hey Maya!",
    "Hi there,",
    "Hello everyone!",
    "Hi Maya, coffee?",
  ])
    assert.deepEqual(draftChecks(text, person), []);
  assert.deepEqual(draftChecks("Hi O’Neil,", { name: "O'Neil Jones" }), []);
  assert.deepEqual(draftChecks("Hi E\u0301lodie,", { name: "Élodie Li" }), []);
});

test("common template formats can be caught before copying", () => {
  for (const token of ["[day]", "{{company}}", "<first_name>", "TODO", "TBD"]) {
    assert.match(
      draftChecks("Hi Maya, coffee " + token + "?", person)[0],
      /placeholder/,
    );
  }
  assert.deepEqual(
    draftChecks("Hi Maya, can we compare todoist setups?", person),
    [],
  );
});

test("eight consecutive words flag personal, reason or circle notes, without disclosing them", () => {
  const group = {
    memory: "The team shared a tough launch week last October.",
  };
  for (const note of [person.memory, person.reason, group.memory]) {
    const draft = "Hi Maya! " + note.toUpperCase().replaceAll(" ", ", ");
    const [flag] = draftChecks(draft, person, [group]);
    assert.match(flag, /saved note/);
    assert.doesNotMatch(flag, /onboarding|launch/i);
  }
  assert.deepEqual(
    draftChecks("Hi Maya! The team shared a tough launch week.", person, [
      group,
    ]),
    [],
  );
  assert.deepEqual(draftChecks("Hi Maya, " + group.memory, person), []);
  assert.deepEqual(draftChecks("", person, [group]), []);
});

test("timing alone reverses Ari and Jordan without mutating the demo rankings", () => {
  const { contacts, circles } = demoState();
  const ranked = recommendations(contacts, circles);
  const snapshot = structuredClone(ranked);
  const items = explainShortlist(ranked);
  assert.deepEqual(ranked, snapshot);
  assert.deepEqual(
    items.map((r) => [r.name, r.timingRank]),
    [
      ["Maya Patel", 1],
      ["Ari Kim", 3],
      ["Jordan Lee", 2],
    ],
  );
  assert.ok(items[1].context.includes("Close connection"));
  assert.ok(!items[2].context.includes("Close connection"));
  assert.doesNotMatch(
    JSON.stringify(items),
    /onboarding|reliability|Friday demos/,
  );
  assert.equal(ranked[0].score, 105);
});

test("both rankings exclude replies, archived contacts, recent hellos and future snoozes", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const people = [
    { name: "Bea" },
    { name: "Ali" },
    { name: "Colin", needsReply: true },
    { name: "Dev", archived: true },
    { name: "Elliot", lastContactAt: new Date(now - DAY).toISOString() },
    { name: "Flo", snoozedUntil: new Date(now + DAY).toISOString() },
  ].map(normalizeContact);
  const picks = explainShortlist(recommendations(people, [], now));
  assert.deepEqual(
    picks.map((p) => [p.name, p.timingRank]),
    [
      ["Ali", 1],
      ["Bea", 2],
    ],
  );
  assert.match(picks[0].timing, /No check-in/);
  assert.deepEqual(picks[0].context, []);
  assert.deepEqual(explainShortlist([]), []);
});
