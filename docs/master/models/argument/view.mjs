export const title = "An issue in Decisions, with its arguments";
const issue = (v, d) => {
  if (v.dec[d] === "decided") return "Decided";
  if (v.dec[d] === "withdrawn") return "Withdrawn or merged";
  const linked = v.links.filter((l) => l[2] === d && (l[3] === "objects" || l[3] === "frame")).map((l) => l[1]);
  if (linked.length === 0) return "Open, no objection";
  if (linked.some((a) => v.pin[a] !== v.cv)) return "Open, an argument is stale";
  const answered = linked.every((o) => v.arg[o] !== "standing" || v.links.some((l) => l[2] === o && l[3] === "replies" && v.arg[l[1]] === "standing"));
  return answered ? "Open, every objection answered" : "Open, an objection unanswered";
};
export const state = (v) => ({ "Issue 1": issue(v, "d1"), "Issue 2": issue(v, "d2") });
export const step = (a) => ({
  SchemaChanges: "the argument schema changes",
  Migrate: "a migration moves an argument to the new schema",
  RaiseQuestion: "an argument raises a question of its own",
  Tick: "the person does not answer for a wait period",
  EscalateWait: "the wait escalates to the next holder",
  Propose: "an author writes an argument",
  Object: "an argument objects to an option",
  ObjectFrame: "an argument objects to the question itself",
  Reply: "an argument replies to an objection",
  Retract: "the author retracts an argument",
  CitedChanges: "a cited source changes",
  Reaffirm: "a person rereads the source and reaffirms",
  AutoFollow: "the pin follows the source on its own",
  Decide: "a person writes the determination",
  Withdraw: "a person withdraws the issue",
  Merge: "a person merges a duplicate issue",
  RetireUnanswered: "the wait runs out and the issue retires",
})[a] ?? null;
