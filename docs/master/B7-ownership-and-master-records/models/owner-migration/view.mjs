const P = { pg: "process group 1.2", fn: "function 1" };
export const title = "Owner change of record type t (R4)";
export const state = (v) => {
  const where = v.owner === "pg" ? "Owned by 1.2" : "Owned by function 1";
  const left = [];
  if (v.recAt.some((p) => p !== v.owner)) left.push("section left behind");
  if (v.draftAt !== "none" && v.draftAt !== v.owner) left.push("draft left behind");
  if (v.reqTo !== "none" && v.reqTo !== v.owner) left.push("request to old owner");
  return left.length ? `${where}, ${left.join(", ")}` : where;
};
export const group = (v) => (v.owner === "pg" ? "before" : "after");
export const colors = { before: "blue", after: "teal" };
export const step = (action) => ({
  Write: "a step writes t",
  Draft: "an agent drafts t, held",
  Accept: "the person accepts the draft",
  Raise: "an import misses t, request raised",
  Answer: "the owner answers the request",
  ChangeOwner: "an amendment moves t's owner",
  Done: null,
}[action] ?? action);
