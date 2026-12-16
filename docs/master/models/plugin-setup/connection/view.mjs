export const title = "Connection (one outside system a business connected)";
export const state = (v) => {
  const box = { absent: "Not declared", declared: "Declared, not filled", connected: "Connected", failing: "Failing", revoked: "Revoked" }[v.st];
  if (v.st === "declared" && v.token === "live") return "Declared, Nango holds a token";
  if (v.st === "revoked" && v.token === "live") return "Revoked, stray Nango connection";
  return box;
};
export const step = (a) => ({
  PersonDeclares: "a person declares it",
  AuthFinishes: "Nango's hosted auth finishes",
  PersonConnects: "the person connects it, signed",
  CallsFail: "a refresh or probe fails",
  Recovers: "a refresh or probe succeeds",
  PersonRevokes: "a person revokes it in the box",
  DeleteInNango: "Naive deletes it in Nango, or the sweep does",
})[a] ?? null;
