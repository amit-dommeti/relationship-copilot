import test from "node:test";
import assert from "node:assert/strict";
import {
  bindDraftTour,
  createDraftTour,
  wantsDraftTour,
} from "../web/draft-tour.js";
import { demoState } from "../web/demo.js";

test("only an explicit tour=1 requests the sample composer", () => {
  assert.equal(wantsDraftTour("?tour=1"), true);
  assert.equal(wantsDraftTour("?source=portfolio&tour=1"), true);
  for (const query of [
    "",
    "?tour",
    "?tour=0",
    "?tour=10",
    "?demo=1",
    "?tour=true",
  ])
    assert.equal(wantsDraftTour(query), false);
});

test("the fictional check uses the same flags as the editable composer", () => {
  const tour = createDraftTour();
  assert.equal(tour.original, "Hi Ari, are you free for coffee [day]?");
  const start = tour.review(tour.original);
  assert.equal(start.messages.length, 2);
  assert.match(start.messages[0], /Ari.*Maya/);
  assert.match(start.messages[1], /\[day\]/);
  assert.match(
    tour.review("Hi Maya, coffee [day]?").messages[0],
    /placeholder/,
  );
  assert.match(tour.review("Hi Ari, coffee tomorrow?").messages[0], /greeting/);
  assert.match(tour.review(tour.recipient.memory).messages[0], /saved note/);
  assert.equal(tour.review("Hi Maya, coffee Thursday?").attention, false);
  assert.equal(tour.review(" ").title, "Try a greeting");
});

test("one tap fixes both warnings and a second restores the example without touching any contact", () => {
  const sandbox = demoState();
  sandbox.contacts.find((person) => person.id === "maya").draft =
    "Existing demo draft";
  const before = structuredClone(sandbox);
  const tour = createDraftTour();
  assert.equal(tour.recipient.name, "Maya Patel");
  const recipient = structuredClone(tour.recipient);
  const input = new EventTarget();
  const fix = new EventTarget();
  const heading = {};
  const list = {
    replaceChildren(...children) {
      this.lines = children.map((node) => node.textContent);
    },
  };
  const status = {
    dataset: {},
    querySelector: (s) => ({ strong: heading, ul: list })[s],
  };
  bindDraftTour(
    {
      ownerDocument: { createElement: () => ({}) },
      querySelector: (s) =>
        ({ "#tour-draft": input, "#tour-fix": fix, "#tour-checks": status })[s],
    },
    tour,
  );
  assert.equal(input.value, tour.original);
  assert.equal(list.lines.length, 2);
  assert.equal(fix.textContent, "Apply sample fix");
  fix.dispatchEvent(new Event("click"));
  assert.equal(input.value, "Hi Maya, are you free for coffee Thursday?");
  assert.equal(heading.textContent, "Both checks cleared");
  assert.equal(status.dataset.attention, "false");
  assert.equal(fix.textContent, "Show original");
  fix.dispatchEvent(new Event("click"));
  assert.equal(input.value, tour.original);
  assert.equal(status.dataset.attention, "true");
  input.value = "Hi Maya, coffee [day]?";
  input.dispatchEvent(new Event("input"));
  assert.equal(list.lines.length, 1);
  assert.match(list.lines[0], /placeholder/);
  assert.deepEqual(tour.recipient, recipient);
  assert.deepEqual(sandbox, before);
});
