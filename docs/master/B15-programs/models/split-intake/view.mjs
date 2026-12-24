export const title = "One product's standard, beside a product nobody answers about";
const words = (v) => !v.known.b ? "Not on record" : v.step.b === "working" ? "Its run works" : v.step.b === "waiting" ? "Waiting on a person"
  : v.st.b === "accepted" ? "Accepted and told" : v.st.b === "draft" ? "Drafted, its run is due" : v.st.b === "no" ? "Turned down, the intake is due" : "Owed a standard";
export const state = words;
export const step = (act, f, t) => {
  const a = act.split("(")[0];
  if (words(f) === words(t)) return null;
  return { NewProduct: "the product is put on record", IntakeDrafts: "the intake drafts it and closes", RunStarts: "the loop starts the standard's own run", RunWorks: t.step.b === "waiting" ? "the run asks a person" : "the run tells the maker and ends", PersonSaysYes: "a person accepts it", PersonSaysNo: "a person says no and why" }[a] ?? null;
};
