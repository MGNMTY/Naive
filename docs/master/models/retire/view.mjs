export const title = "Retiring a thing others point at";
const live = (v) => Object.values(v.ref).some((x) => x === "onX");
const S = { live: "In use", retiring: "Retire asked", retired: "Retired" };
export const state = (v) => `${S[v.st]}, ${live(v) ? "live references" : "no live references"}`;
export const step = (act) => ((a) => ({ AddRef: "a new reference is made", EndRef: "a reference ends", AskRetire: "a person asks to retire", Cancel: "the person takes it back", Migrate: "a person migrates a reference", Retire: "the retire lands" })[a] ?? null)(act.split("(")[0]);
