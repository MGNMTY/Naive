export const title = "A wait on a person";
const L = { waiting: "Waiting on the holder", reminded: "Reminded", delegated: "With the delegate", level0: "At level 0" };
export const state = (v) => (v.done ? (v.by === "model" ? "Answered by a model" : "Answered") : L[v.lvl]);
export const step = (act, f, t) => { const a = act.split("(")[0];
  if (a === "ClockFires") return t.lvl === f.lvl ? "time passes" : "the deadline passes";
  if (a === "Answers") return t.by === "model" ? "a model answers" : `${t.by === "holder" ? "the holder" : t.by === "delegate" ? "the delegate" : "the founder"} signs an answer`;
  return null;
};
