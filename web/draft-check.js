// Advisory only. Never echo private notes into the guidance or alter the draft.
const words = (text) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) || [];

function* phrases(tokens) {
  // Long enough to discount short shared names and ordinary greetings.
  const size = 8;
  for (let i = 0; i + size <= tokens.length; i++)
    yield tokens.slice(i, i + size).join(" ");
}

function copiesNote(text, notes) {
  const draft = new Set(phrases(words(text)));
  if (!draft.size) return false;
  for (const note of notes) {
    if (!note) continue;
    for (const phrase of phrases(words(note)))
      if (draft.has(phrase)) return true;
  }
  return false;
}

export function draftChecks(text, contact, circles = []) {
  const flags = [];
  const greeting = text
    .trim()
    .match(/^(?:hi|hey|hello|dear)\s+([\p{L}\p{M}’'-]+)\s*[,!.:]/iu);
  if (
    greeting &&
    !/^(there|everyone|all|team|folks|friend)$/i.test(greeting[1])
  ) {
    const expected = contact.name.trim().split(/\s+/)[0];
    if (words(greeting[1]).join("") !== words(expected).join(""))
      flags.push("Double-check the greeting against the recipient’s name.");
  }
  if (
    /\[[^\]\n]{1,100}\]|\{\{[^}\n]{1,100}\}\}|<(?:name|first[ _-]?name|company)>|\b(?:TBD|TODO)\b/iu.test(
      text,
    )
  )
    flags.push("Replace the placeholder before you copy.");
  const notes = [
    contact.memory,
    contact.reason,
    ...circles.map((g) => g.memory),
  ];
  if (copiesNote(text, notes))
    flags.push(
      "A passage matches a saved note. Check whether you want to share it.",
    );
  return flags;
}
