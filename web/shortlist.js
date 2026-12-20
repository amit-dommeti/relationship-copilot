// Browsing is a view over the current ranking. It never writes a skip,
// changes a reminder or affects which people are eligible.
const groupSize = 3;
export function shortlistPage(ranked, requested = 0) {
  const total = ranked.length;
  const last = Math.max(0, Math.ceil(total / groupSize) - 1);
  const page = Number.isInteger(requested)
    ? Math.max(0, Math.min(last, requested))
    : 0;
  const offset = page * groupSize;
  const picks = ranked.slice(offset, offset + groupSize);
  const start = offset + 1;
  const end = offset + picks.length;
  return {
    picks,
    offset,
    page,
    range: last
      ? (start === end ? String(end) : start + "–" + end) +
        " of " +
        total +
        " suggestions"
      : "A few people worth making time for.",
    previous: page > 0 ? page - 1 : null,
    next: !last ? null : page === last ? 0 : page + 1,
  };
}

// Keep the same candidate set and tie-breaker when comparing with timing alone.
export function explainShortlist(ranked, page = 0) {
  const order = [...ranked].sort(
    (a, b) =>
      b.factors.timing - a.factors.timing ||
      a.contact.name.localeCompare(b.contact.name),
  );
  return shortlistPage(ranked, page).picks.map((pick) => {
    const { contact, days, factors } = pick;
    return {
      name: contact.name,
      timingRank: order.indexOf(pick) + 1,
      timing:
        days === null
          ? "No check-in recorded yet"
          : days +
            " days since your last hello · " +
            contact.cadence +
            "-day rhythm",
      context: [
        factors.favorite && "Close connection",
        factors.memory && "Personal note",
        factors.reason && "Reason to reconnect",
        factors.circle && "Shared memory",
      ].filter(Boolean),
    };
  });
}
