import { draftChecks } from "./draft-check.js";
import { demoState } from "./demo.js";

const original = "Hi Ari, are you free for coffee [day]?";
const corrected = "Hi Maya, are you free for coffee Thursday?";

export function wantsDraftTour(search) {
  return new URLSearchParams(search).get("tour") === "1";
}

// Keep the tour separate from the live composer and its autosave queue.
// Use a fresh fictional recipient even after someone edits the sandbox.
export function createDraftTour() {
  const { contacts, circles } = demoState();
  const recipient = contacts.find((c) => c.id === "maya");
  const shared = circles.filter((group) =>
    recipient.circleIds.includes(group.id),
  );

  function review(value) {
    const flags = draftChecks(value, recipient, shared);
    const fixed = value === corrected;
    // Only tailor wording for this exact example. Edited text gets the
    // regular composer's checks, including its private-note warning.
    let title = "Before you copy";
    let messages = flags;
    if (value === original && flags.length === 2) {
      messages = [
        "The greeting says Ari. This draft is for Maya.",
        "Choose a day to replace [day].",
      ];
    } else if (!value.trim()) {
      title = "Try a greeting";
      messages = ["Write a note for Maya or try the sample fix."];
    } else if (!flags.length) {
      title = fixed ? "Both checks cleared" : "No issues flagged";
      messages = [
        fixed
          ? "The greeting now says Maya and the invitation suggests Thursday."
          : "Give it one last read in your own voice.",
      ];
    }
    return {
      title,
      messages,
      attention: flags.length > 0,
      action: fixed ? "Show original" : "Apply sample fix",
      next: fixed ? original : corrected,
    };
  }
  return { recipient, original, review };
}

export function bindDraftTour(panel, tour) {
  const field = panel.querySelector("#tour-draft");
  const action = panel.querySelector("#tour-fix");
  const status = panel.querySelector("#tour-checks");
  const title = status.querySelector("strong");
  const details = status.querySelector("ul");
  let last = "";
  function paint() {
    const state = tour.review(field.value);
    const signature = JSON.stringify(state);
    if (last === signature) return;
    last = signature;
    action.textContent = state.action;
    title.textContent = state.title;
    status.dataset.attention = String(state.attention);
    details.replaceChildren(
      ...state.messages.map((message) => {
        const line = panel.ownerDocument.createElement("li");
        line.textContent = message;
        return line;
      }),
    );
  }
  field.addEventListener("input", paint);
  action.addEventListener("click", () => {
    field.value = tour.review(field.value).next;
    paint();
  });
  field.value = tour.original;
  paint();
}
