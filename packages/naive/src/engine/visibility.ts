// Field visibility (publishing gate): whether a record's field may be published, and how.
//
//   public        the internal and public wording are the same: a public component may render the field
//   variant       publishable only through a separate public variant (an MDX file that names its source)
//   partner       never published, and readable by an outside party cleared for partner (an investor, a supplier)
//   internal      never published (the default for every field)
//   confidential  above internal, known only to an access list; see `level` C1 to C4
//
// The levels are ordered public < partner < internal < confidential. A variant field's own wording is not approved
// for the public, so it ranks with partner. An audience is cleared to public, partner or internal (audiences.json);
// visibleTo(level, clearance) says whether a field at that level reaches it. Confidential is never a clearance.
//
// A record's visibility lives beside it: <record>.visibility.json, as
//   { "fields": { "statement": { "visibility": "public", "sha256": "<of the approved wording>", "approved_by": "Torian" } } }
// Approving a field as public pins its wording: when the field's value no longer hashes to the
// approved sha256, it is treated as variant until a person approves the new wording. Only a person sets a field
// public or partner, and a field set by anyone else reads as internal.
//
//   node packages/naive/src/engine/visibility.ts <venture dir> <record path> [--json]   each field's visibility

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { frontmatter } from "./frontmatter.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { agentFromEnv } from "../core/provenance.ts";
import { writeRecord } from "../store/record-write.ts";
import { now as clockNow } from "../platform/clock.ts";

/** One field's entry in a record's visibility sidecar. */
export type SidecarField = { visibility?: string, level?: string, sha256?: string, approved_by?: string, approved_at?: string, proposed?: { visibility: string, sha256?: string, by: string, at: string } };
/** A field's visibility now, and why when it differs from what was declared. */
export type Visibility = { visibility: Level, declared: string | null, level?: string | null, stale?: string, approved_by?: string };

export const LEVELS = ["public", "variant", "partner", "internal", "confidential"] as const;
export type Level = (typeof LEVELS)[number];
/** The levels an audience is cleared to, lowest first. They are also the levels a person sets on a field (setLevel). */
export const CLEARANCES = ["public", "partner", "internal"] as const;
export type Clearance = (typeof CLEARANCES)[number];
const RANK: Record<Level, number> = { public: 0, variant: 1, partner: 1, internal: 2, confidential: 3 };
export const isLevel = (x: unknown): x is Level => (LEVELS as readonly unknown[]).includes(x);
export const isClearance = (x: unknown): x is Clearance => (CLEARANCES as readonly unknown[]).includes(x);
/** Whether a field at this level reaches an audience with this clearance. Pure. */
export const visibleTo = (level: Level, clearance: Clearance): boolean => RANK[level] <= RANK[clearance];

const load = (f: string) => JSON.parse(readFileSync(f, "utf8"));
export const hash = (v: unknown) => createHash("sha256").update(typeof v === "string" ? v : JSON.stringify(v)).digest("hex");
const get = (o: unknown, path: string) => path.split(".").reduce<unknown>((x, k) => (x == null ? undefined : (x as Record<string, unknown>)[k]), o);

/** The visibility sidecar of a venture-relative record path (strategy/problem.json), or {}. */
export function sidecar(dir: string, rel: string): Record<string, SidecarField> {
  const f = ventureFile(dir, rel.replace(/\.json$/, ".visibility.json"));
  return existsSync(f) ? load(f).fields ?? {} : {};
}

/** One field's visibility now: its declared level, demoted to variant when the approved wording changed. */
export function visibilityOf(dir: string, rel: string, field: string): Visibility {
  return fieldVisibility(sidecar(dir, rel)[field], field, () => { const f = ventureFile(dir, rel); return existsSync(f) ? load(f) : undefined; }, (id) => isPerson(dir, id));
}

/**
 *  One field's visibility from its sidecar entry, the record it sits in (read only for a public field) and who is a
 *  person. Public and partner hold only when a person set them; public also only while the wording hashes as approved. Pure.
 */
export function fieldVisibility(v: SidecarField | undefined, field: string, record: () => unknown, person: (_id: unknown) => boolean): Visibility {
  if (!v || !isLevel(v.visibility)) return { visibility: "internal", declared: null };
  const declared = v.visibility;
  // Only a person sets public or partner (a recorded two-way-door decision): no approver, or a role's id, is no approval.
  const unapproved = (): Visibility => ({ visibility: "internal", declared, stale: v.approved_by ? `${v.approved_by} is not a person in people/people.json: only a person approves a field as ${declared}` : `no person approved it as ${declared}` });
  if (declared === "partner") return person(v.approved_by) ? { visibility: "partner", declared, approved_by: v.approved_by } : unapproved();
  if (declared !== "public") return { visibility: declared, declared, level: v.level ?? null };
  const value = get(record(), field);
  if (value === undefined) return { visibility: "internal", declared, stale: "the field is missing" };
  if (v.sha256 !== hash(value)) return { visibility: "variant", declared, stale: "the wording changed after it was approved as public" };
  if (!person(v.approved_by)) return unapproved();
  return { visibility: "public", declared, approved_by: v.approved_by };
}

/** Whether an approver id names a known person: an id or name in the venture's people/people.json. */
export function isPerson(dir: string, id: unknown) {
  const f = ventureFile(dir, "people/people.json");
  if (!existsSync(f)) return false;
  try { return personIn(load(f), id); } catch { return false; }
}

/** Whether an id names a person in a parsed people/people.json, by id or name. Pure. */
export function personIn(people: unknown, id: unknown): boolean {
  if (!id || typeof id !== "string" || !people || typeof people !== "object") return false;
  const list = (people as { people?: unknown }).people;
  return Array.isArray(list) && list.some((p: { id?: unknown, name?: unknown } | null) => p?.id === id || p?.name === id);
}

/** A record as the public may see it: each top-level field that is public or has an approved variant. */
export function publicView(dir: string, rel: string, rec: unknown) {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return null;
  return Object.fromEntries(Object.keys(rec).map((k) => [k, publicValue(dir, rel, k)] as const).filter((e): e is readonly [string, NonNullable<ReturnType<typeof publicValue>>] => Boolean(e[1])).map(([k, v]) => [k, v.value]));
}

/**
 *  A person sets a field's level: public pins its current wording by sha256 in the record's sidecar, partner and
 *  internal pin nothing. An agent may only propose (proposed: <level>), which leaves the field as it was. Returns the
 *  sidecar entry. Another field somebody set at the same moment keeps its level.
 */
export function setLevel(dir: string, rel: string, field: string, level: Clearance, { by, propose = false, agentId }: { by?: string, propose?: boolean, agentId?: string } = {}): { ok: boolean, error?: string, result?: { record: string, field: string } & SidecarField } {
  const f = ventureFile(dir, rel);
  if (!existsSync(f)) return { ok: false, error: `no record ${rel}` };
  const value = get(load(f), field);
  if (value === undefined) return { ok: false, error: `${rel} has no field ${field}` };
  const sidecar = rel.replace(/\.json$/, ".visibility.json");
  if (!propose && !isPerson(dir, by)) return { ok: false, error: by ? `${by} is not a person in people/people.json: only a person approves a field as ${level}; an agent proposes (--propose)` : `approving a field as ${level} needs the person's name (--by)` };
  const at = clockNow().toISOString().replace(/\.\d+Z$/, "Z");
  const pin = level === "public" ? { sha256: hash(value) } : {};
  const next = (was: SidecarField | undefined): SidecarField => propose ? { ...(was ?? { visibility: "internal" }), proposed: { visibility: level, ...pin, by: agentId ?? "agent", at } }
    : { visibility: level, ...pin, approved_by: by, approved_at: at };
  let entry: SidecarField = next(undefined);
  writeRecord(dir, sidecar, (stored: unknown) => {
    const side = (stored ?? {}) as { fields?: Record<string, SidecarField> };
    entry = next(side.fields?.[field]);
    return { ...side, fields: { ...side.fields, [field]: entry } };
  }, {
    agent: propose ? agentFromEnv("agent", "cli", { id: agentId ?? "agent" }) : agentFromEnv("person", "cli", { id: by }),
    note: propose ? `proposed ${field} of ${rel} as ${level}` : `approved ${field} of ${rel} as ${level}`,
  });
  return { ok: true, result: { record: rel, field, ...entry } };
}

/** A person approves a field as public, pinning its wording; an agent proposes. setLevel at public. */
export const setPublic = (dir: string, rel: string, field: string, opts: { by?: string, propose?: boolean, agentId?: string } = {}) => setLevel(dir, rel, field, "public", opts);

/** The approved public variant of a field: an MDX file whose frontmatter has variant_of: <rel>#<field> and publish: true. */
export function variantOf(dir: string, rel: string, field: string, contentDirs = ["marketing/content", "operations/marketing/content"]) {
  for (const d of contentDirs) {
    const root = ventureFile(dir, d);
    if (!existsSync(root)) continue;
    for (const name of readdirSync(root, { recursive: true }).map(String).filter((n) => n.endsWith(".mdx"))) {
      const { meta, body } = frontmatter(readFileSync(join(root, name), "utf8"));
      const approved_by = [meta.approved_by].flat().find((p) => isPerson(dir, p));
      if (meta.variant_of === `${rel}#${field}` && meta.publish === true && approved_by) return { value: body.trim(), file: `${d}/${name}`, approved_by };
    }
  }
  return null;
}

/** What a public component may show for a field: its own wording when public, its approved variant when variant, else null. */
export function publicValue(dir: string, rel: string, field: string) {
  const v = visibilityOf(dir, rel, field);
  if (v.visibility === "public") return { value: get(load(ventureFile(dir, rel)), field), from: "field", approved_by: v.approved_by };
  if (v.visibility === "variant") { const x = variantOf(dir, rel, field); return x ? { value: x.value, from: x.file, approved_by: x.approved_by } : null; }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir, rel] = process.argv.slice(2);
  if (!dir || !rel) { console.error("usage: node packages/naive/src/engine/visibility.ts <venture dir> <record path> [--json]"); process.exit(2); }
  const f = ventureFile(dir, rel);
  const fields = existsSync(f) ? Object.keys(load(f)) : [];
  const out = Object.fromEntries(fields.map((k) => [k, visibilityOf(dir, rel, k)]));
  console.log(process.argv.includes("--json") ? JSON.stringify(out, null, 2) : Object.entries(out).map(([k, v]) => `${k.padEnd(20)} ${v.visibility}${v.stale ? ` (${v.stale})` : ""}`).join("\n"));
}

// Confidentiality (above internal). A record's sidecar may say
//   { "record": { "visibility": "confidential", "level": "C3", "access": ["Torian", "cfo"] } }
// C1 restricted: internal, by role. C2 confidential and C3 secret: only ids in access may know the record
// exists. C4 founder-only: only a person in access, never an agent. Reads answer "no such record" to anyone
// else, so existence is not revealed.
export const CONFIDENTIAL_LEVELS = ["C1", "C2", "C3", "C4"];

export function confidentialityOf(dir: string, rel: string): { level: string, access: string[] } | null {
  // Only a record file has a sidecar; a log such as freshness.jsonl has none, and must not be read as one.
  if (!/\.(json|md|mdx)$/.test(rel) || /\.visibility\.json$/.test(rel)) return null;
  const f = ventureFile(dir, rel.replace(/\.(json|md|mdx)$/, ".visibility.json"));
  return existsSync(f) ? confidentialIn(load(f)) : null;
}

/** A parsed sidecar's record-level confidentiality, or null when the record is not confidential. Pure. */
export function confidentialIn(side: unknown): { level: string, access: string[] } | null {
  const r = side && typeof side === "object" ? (side as { record?: { visibility?: unknown, level?: unknown, access?: unknown } }).record : null;
  if (r?.visibility !== "confidential") return null;
  return { level: typeof r.level === "string" && CONFIDENTIAL_LEVELS.includes(r.level) ? r.level : "C2", access: Array.isArray(r.access) ? r.access.filter((x): x is string => typeof x === "string") : [] };
}

/** Whether this actor may know the record exists. actor: "person" or "agent"; id: their person or role id. */
export function mayKnow(dir: string, rel: string, { actor = "agent", id }: { actor?: string, id?: string } = {}) {
  const c = confidentialityOf(dir, rel);
  if (!c || c.level === "C1") return true;
  if (!id || !c.access.includes(id)) return false;
  return c.level !== "C4" || actor === "person";
}
