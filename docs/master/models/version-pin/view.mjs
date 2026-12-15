export const title = "A breaking change to a versioned definition (R5)";
export const state = (v) => {
  const head = v.current === 1 ? "v1 live" : v.loaded.includes(1) ? "v2 live, v1 loaded" : "v2 live, v1 unloaded";
  const marks = [];
  if (v.runLive) marks.push(`run on v${v.runVer}`);
  if (v.recVer !== 0 && v.recVer !== v.current) marks.push(`record in v${v.recVer} shape`);
  if (v.servedVer !== 0 && v.servedVer !== v.current) marks.push("stale derived value served");
  return marks.length ? `${head}, ${marks.join(", ")}` : head;
};
export const group = (v) => (v.current === 1 ? "before" : "after");
export const colors = { before: "blue", after: "teal" };
export const step = (action, from, to) => ({
  StartRun: "a run starts",
  EndRun: "the run ends",
  RunWrite: "the run stores the record",
  Publish: "a pull request publishes v2",
  Retire: "v1 is unloaded",
  ReadDerived: to.cacheVer !== from.cacheVer ? "a reader recomputes the derived value" : "a reader gets the cached value",
  Done: null,
}[action] ?? action);
