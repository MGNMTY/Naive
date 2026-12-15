// Migration record-type-renames (framework 0.6.0): two record types took new names, decided 2026-12-14, so the
// master design's stakeholder profile and engagement program could use the words.
//
//   stakeholder  -> project-stakeholder-register   (capabilities, capabilities/stakeholders/<id>.json)
//   engagement   -> service-engagement             (service delivery, service-delivery/engagements/<id>.json)
//
// The records stay where they are: their folders and routes did not change. What changes is every field of a
// business record that names a record type by id:
//
//   1. operations/teams/<id>.json   owns.record_types[]
//   2. views/<id>.json              record
//   3. knowledge/sources.json       the keys of records, and rules[].record
//   4. it/connections/<id>.json     authoritative_for[].record
//   5. governance/roles/<id>/role.json   reads[] and artifacts[].record_type
//
// A record that names neither old id is left as it is, so a rerun writes nothing. A file that does not parse is
// escalated and left as it is. Every read and change goes through ctx (packages/naive/src/engine/upgrades.ts).

/** The part of the upgrade context (packages/naive/src/engine/upgrades.ts) this migration uses. */
type Ctx = {
  records(folder: string): { path: string; value?: unknown; error?: string }[];
  recordsUnder(folder: string): { path: string; value?: unknown; error?: string }[];
  record(rel: string): { path: string; value?: unknown; error?: string } | null;
  write(rel: string, text: string, opts?: { note?: string }): void;
  escalate(msg: string): void;
  note(msg: string): void;
};

export const id = "record-type-renames";
export const describe = "Renames record type stakeholder to project-stakeholder-register and engagement to service-engagement wherever a record names a type";

/** Each old record type id and the id it became. */
export const RENAMED: Readonly<Record<string, string>> = {
  stakeholder: "project-stakeholder-register",
  engagement: "service-engagement",
};

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const renamed = (x: unknown): unknown => (typeof x === "string" && RENAMED[x]) || x;
const json = (x: unknown): string => JSON.stringify(x, null, 2) + "\n";

/** A team with its owned record types renamed. Pure. */
export function team(t: Obj): Obj {
  const owns = t["owns"];
  if (!isObj(owns) || !Array.isArray(owns["record_types"])) return t;
  return { ...t, owns: { ...owns, record_types: owns["record_types"].map(renamed) } };
}

/** A saved view with its record type renamed. Pure. */
export const view = (v: Obj): Obj => ("record" in v ? { ...v, record: renamed(v["record"]) } : v);

/** A source map with its record keys and its rules' record types renamed. Pure. */
export function sources(s: Obj): Obj {
  const out: Obj = { ...s };
  if (isObj(s["records"])) out["records"] = Object.fromEntries(Object.entries(s["records"]).map(([k, v]) => [renamed(k) as string, v]));
  if (Array.isArray(s["rules"])) out["rules"] = s["rules"].map((r) => (isObj(r) && "record" in r ? { ...r, record: renamed(r["record"]) } : r));
  return out;
}

/** A connection with the record types it is authoritative for renamed. Pure. */
export function connection(c: Obj): Obj {
  const a = c["authoritative_for"];
  if (!Array.isArray(a)) return c;
  return { ...c, authoritative_for: a.map((r) => (isObj(r) && "record" in r ? { ...r, record: renamed(r["record"]) } : r)) };
}

/** A role with the record types it reads and makes renamed. Pure. */
export function role(r: Obj): Obj {
  const out: Obj = { ...r };
  if (Array.isArray(r["reads"])) out["reads"] = r["reads"].map(renamed);
  if (Array.isArray(r["artifacts"])) out["artifacts"] = r["artifacts"].map((a) => (isObj(a) && "record_type" in a ? { ...a, record_type: renamed(a["record_type"]) } : a));
  return out;
}

export function apply(_dir: string, ctx: Ctx) {
  let wrote = 0;
  const one = (got: { path: string; value?: unknown; error?: string }, rename: (o: Obj) => Obj) => {
    if (got.error !== undefined || !isObj(got.value)) { ctx.escalate(`${got.path} does not parse (${got.error ?? "not an object"}); left as it is`); return; }
    const after = rename(got.value);
    if (json(after) === json(got.value)) return;
    ctx.write(got.path, json(after), { note: "record type stakeholder is now project-stakeholder-register, and engagement is now service-engagement" });
    wrote++;
  };
  for (const r of ctx.records("operations/teams")) one(r, team);
  for (const r of ctx.records("views")) one(r, view);
  for (const r of ctx.records("it/connections")) one(r, connection);
  for (const r of ctx.recordsUnder("governance/roles")) if (r.path.endsWith("/role.json")) one(r, role);
  const map = ctx.record("knowledge/sources.json");
  if (map) one(map, sources);
  if (wrote) ctx.note(`${wrote} record${wrote === 1 ? "" : "s"} now name${wrote === 1 ? "s" : ""} project-stakeholder-register or service-engagement`);
}
