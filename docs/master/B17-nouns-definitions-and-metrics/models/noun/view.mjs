const st = (v, n) => !v.exists[n] ? "absent" : v.rejected[n] ? "rejected" : (v.replacedBy[n] !== "None" && v.replacedBy[n] != null && typeof v.replacedBy[n] === "string" && v.replacedBy[n] !== "None") ? "retired" : v.admittedBy[n] !== "none" ? "admitted" : "proposed";
const inCode = (v, n) => (Array.isArray(v.code) ? v.code : []).includes(n);
export const title = "The noun kind, as seen from noun a";
export const state = (v) => {
  const s = st(v, "a");
  const label = { absent: "Absent", proposed: v.engineOK.a ? "Proposed, checks pass" : "Proposed, checks not run", admitted: "Admitted", retired: "Retired", rejected: "Rejected" }[s];
  return inCode(v, "a") ? `${label}, cited in code` : label;
};
export const step = (action, from, to) => {
  const a = action.replace(/\(.*$/, "");
  if (JSON.stringify(from) === JSON.stringify(to)) return null;
  const sa = st(from, "a"), ta = st(to, "a");
  const codeA = inCode(to, "a") && !inCode(from, "a");
  if (sa === ta && !codeA && from.engineOK.a === to.engineOK.a) return null;
  if (a === "Retire" && sa === ta) return "another noun is retired onto it, with its uses";
  return {
    Propose: "anyone proposes it",
    Amend: "anyone rewords it",
    EngineCheck: "the term engine's checks pass",
    Admit: "a person admits it",
    Reject: "a person rejects it",
    UseInCode: "a pull request cites it in code",
    UseInDesign: "a design cites it",
    Reopen: "a person reopens the admission",
    Retire: "a person retires it for its replacement",
  }[a] ?? a;
};
