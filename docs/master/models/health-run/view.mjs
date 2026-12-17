export const title = "The health run";
const anyFlag = (v) => Object.values(v.flagged).some(Boolean);
const anyIssue = (v) => Object.values(v.issues).some((n) => n > 0);
export const state = (v) => {
  if (v.phase === "running") return "Running every check on main";
  if (v.runs === 0) return "Waiting for the first run";
  return anyIssue(v) ? "Waiting, with an issue open for a check that did not fire" : "Waiting, every check fired";
};
export const step = (action, from, to) => ({
  TheScheduleFires: "the nightly schedule or the 20th merge starts a run",
  ACheckIsRun: "one check runs on its known-good and known-bad cases",
  TheReportIsFiled: "the run files its report",
  APersonFixesACheck: "a person merges a fix to a check",
  Done: null,
}[action] ?? action);
