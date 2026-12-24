export const title = "One subject's run, beside a customer whose replies nobody approves";
const words = (v) => v.run.b === "working" ? "Working" : v.run.b === "waiting" ? (v.ans.b === v.draft.b ? "Answered" : "Waiting on a person")
  : v.unseen.b ? "Due" : v.msg.b > v.taken.b ? "Message not in a case" : v.msg.b === 0 ? "No message yet" : "Done";
export const state = words;
export const step = (act, f, t) => {
  const a = act.split("(")[0];
  if (words(f) === words(t)) return null;
  return { CustomerWrites: "the customer writes", Intake: "the intake run opens the case", Start: "the loop starts the case's run", Draft: "the run drafts the reply and waits", PersonApproves: "a person approves", End: "the run ends and is recorded" }[a] ?? null;
};
