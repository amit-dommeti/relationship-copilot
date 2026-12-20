// Keep the same candidate set and tie-breaker when comparing with timing alone.
export function explainShortlist(ranked) {
  const order = [...ranked].sort(
    (a, b) =>
      b.factors.timing - a.factors.timing ||
      a.contact.name.localeCompare(b.contact.name),
  );
  return ranked.slice(0, 3).map((pick) => {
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
