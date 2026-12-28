#!/usr/bin/env node
// Reasons with citations (dynamic decision index, item 4). A decision's reasons[] are claims for or
// against it, or context it rests on, each citing venture records (path plus sha256), evidence,
// research cells or other decisions. Approving a decision freezes its reasons, with the sha256 of
// every cited local file, into that version's provenance. When a cited file later changes, the
// decision is reported, "the reason you decided <id> changed: <ref>", and renders stale.
//
// The helpers; node packages/naive/src/checks/check-reasons.ts is the check.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";

import { ventureFile } from "../core/venture-paths.ts";
import type { DecisionRecord, DecisionRecordReason } from "../records/types/records.d.ts";

type Citation = NonNullable<DecisionRecordReason["citations"]>[number];
// What these helpers read of a decision. The decision docket passes its own view of a decision record, so this asks for no more.
type Reasoned = { status?: string, reasons?: DecisionRecordReason[], provenance?: { approved_at?: string, reasons?: DecisionRecordReason[] } };

/** The venture file a citation names, when it is a local file; else null (an evidence id, a cell, a decision). */
function localFile(dir: string, ref: string): string | null {
  if (!ref || ref.includes("..") || ref.startsWith("/")) return null;
  try { const f = ventureFile(dir, ref); return existsSync(f) && statSync(f).isFile() ? f : null; } catch { return null; }
}

/** sha256 of a cited local file now, or null when the ref is not a local file. */
export function shaOf(dir: string, ref: string): string | null {
  const f = localFile(dir, ref);
  return f ? createHash("sha256").update(readFileSync(f)).digest("hex") : null;
}

/** Reasons with every local citation's version set to the file's sha256 now. With keep, a version
 *  already given is kept (citing time was earlier); without, it is recomputed (freezing at approval). */
export const stamp = <R extends Pick<DecisionRecordReason, "citations">>(dir: string, reasons: R[] | undefined, { keep = true }: { keep?: boolean } = {}): R[] =>
  stampedWith(reasons, (ref) => shaOf(dir, ref), { keep });

/** The same, with whoever keeps the business's records saying what a ref's sha256 is now, or null when it keeps none by that name. Pure. */
export const stampedWith = <R extends Pick<DecisionRecordReason, "citations">>(reasons: R[] | undefined, shaNow: (_ref: string) => string | null, { keep }: { keep: boolean }): R[] =>
  (reasons ?? []).map((r) => ({ ...r, ...(r.citations ? { citations: r.citations.map((c) => {
    if (keep && c.version) return c;
    const v = shaNow(c.ref);
    return v ? { ...c, version: v } : c;
  }) } : {}) }));

/** The frozen citations of a decided decision whose file changed since: [{ref, claim, was, now}]. */
export function changedReasons(dir: string, d: Reasoned) {
  if (d.status !== "decided") return [];
  const out: { ref: string, claim: string, kind: DecisionRecordReason["kind"], was: string, now: string | null }[] = [];
  for (const r of d.provenance?.reasons ?? []) for (const c of r.citations ?? []) {
    if (!c.version) continue;
    const now = shaOf(dir, c.ref);
    // A cited file that is gone counts as changed: what the decision rested on is no longer there.
    if (now !== c.version && (now || !localFile(dir, c.ref))) out.push({ ref: c.ref, claim: r.claim, kind: r.kind, was: c.version, now });
  }
  return out;
}

type Giver = NonNullable<DecisionRecordReason["given_by"]>;
/** The lists of reasons a decision holds: its own, the ones frozen into its approval and the ones of its earlier versions. */
type Holds = { reasons?: unknown, provenance?: unknown, versions?: unknown };
const listOf = (x: unknown): DecisionRecordReason[] => Array.isArray(x) ? x : [];
const frozenOf = (d: Holds): unknown => (d.provenance as Holds | undefined)?.reasons;

/** Reasons with who gave each: whoever is on record for the same claim, else the writer. What a reason itself says of
 *  who gave it is dropped, and so is a name for a claim that is on record with nobody's. Pure. */
export const givenBy = <R extends { claim: string }>(reasons: readonly R[], known: ReadonlyMap<string, Giver | undefined>, writer: Giver): R[] =>
  reasons.map((r) => { const { given_by: _said, ...rest } = r as R & { given_by?: unknown }, who = known.has(r.claim) ? known.get(r.claim) : writer; return { ...rest, ...(who ? { given_by: who } : {}) } as unknown as R; });

/** Who the records say gave each claim. The first record that holds a claim answers for it, its current reasons before its frozen and earlier ones. Pure. */
export function giversOn(records: readonly Holds[]): Map<string, Giver | undefined> {
  const known = new Map<string, Giver | undefined>();
  for (const d of records) for (const reasons of [d.reasons, frozenOf(d), ...(Array.isArray(d.versions) ? d.versions : []).map(frozenOf)]) {
    for (const r of listOf(reasons)) if (!known.has(r.claim)) known.set(r.claim, r.given_by);
  }
  return known;
}

/** A whole decision as someone writes it, with who gave every reason it holds, by the records it was made from. An
 *  earlier version answers for itself, so a claim a person took over since stays the agent's in it. Pure. */
export function namedGivers<D extends Holds>(next: D, from: readonly Holds[], writer: Giver): D {
  const numbered = (d: Holds, v: Holds): Holds[] => (Array.isArray(d.versions) ? d.versions : []).filter((x: { version?: unknown }) => x.version === (v as { version?: unknown }).version);
  const named = (d: Holds, known = giversOn(from)): Holds => ({ ...d,
    ...(Array.isArray(d.reasons) ? { reasons: givenBy(listOf(d.reasons), known, writer) } : {}),
    ...(Array.isArray(frozenOf(d)) ? { provenance: { ...(d.provenance as object), reasons: givenBy(listOf(frozenOf(d)), known, writer) } } : {}) });
  return { ...named(next), ...(Array.isArray(next.versions) ? { versions: next.versions.map((v: Holds) => named(v, giversOn([...from.flatMap((d) => numbered(d, v)), ...from]))) } : {}) } as D;
}

/** One write of a decision, or of a draft of it, as the provenance log tells it: who wrote it, the claims it left on the record (null when its bytes are gone) and, on an approval, the claims the person gave with it. */
export type ReasonWrite = { by: { kind?: string, id?: string } | undefined, claims: readonly string[] | null, given: readonly string[] | undefined };

/** Who gave each claim as their own reason, from every write of one decision, oldest first: the people an approval's
 *  line names it for, and whoever wrote the version it first stood in. A claim an agent wrote first, or that first
 *  stands after a version whose bytes are gone, maps to nobody. A person with no name on the line is "". Pure. */
export function reasonGivers(writes: readonly ReasonWrite[]): Map<string, Set<string>> {
  const givers = new Map<string, Set<string>>();
  let gone = false;
  for (const w of writes) {
    const person = w.by && w.by.kind !== "agent" ? w.by.id ?? "" : null;
    for (const claim of w.claims ?? []) if (!givers.has(claim)) givers.set(claim, new Set(person !== null && !w.given && !gone ? [person] : []));
    if (person !== null) for (const claim of w.given ?? []) givers.set(claim, new Set([...givers.get(claim) ?? [], person]));
    gone = w.claims === null;
  }
  return givers;
}

/** The citation refs a list of reasons supplies, deduplicated, in order. */
export const citesOf = (reasons: Pick<DecisionRecordReason, "citations">[] | undefined): string[] => [...new Set((reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)))];

/** Reasons parsed from CLI arguments: --reason (for), --against, --context each start one; each
 *  --cite <ref> (with an optional following --locator) attaches to the reason before it. */
export function reasonsFromArgs(argv: string[]): DecisionRecordReason[] {
  const out: { claim: string, kind: DecisionRecordReason["kind"], citations: Citation[] }[] = [];
  const kinds: Record<string, DecisionRecordReason["kind"]> = { "--reason": "for", "--against": "against", "--context": "context" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    const reason = out.at(-1), cite = reason?.citations.at(-1);
    if (kinds[a] && v !== undefined) { out.push({ claim: v, kind: kinds[a], citations: [] }); i++; }
    else if (a === "--cite" && v !== undefined) {
      if (!reason) throw new Error("--cite needs a --reason before it");
      reason.citations.push({ ref: v }); i++;
    } else if (a === "--locator" && v !== undefined && cite) { cite.locator = v; i++; }
  }
  return out.map((r) => (r.citations.length ? r : { claim: r.claim, kind: r.kind }));
}

/** Text lines for a decision's reasons: the current ones and, when decided, the frozen ones. */
export function whyLines(dir: string, d: Reasoned & Pick<DecisionRecord, "id" | "question" | "version" | "answer">): string[] {
  const lines = [`${d.id}: ${d.question}`, `  status ${d.status}${d.version ? `, version ${d.version}` : ""}${d.answer ? `\n  answer: ${d.answer}` : ""}`];
  const show = (title: string, rs: DecisionRecordReason[] | undefined) => {
    if (!rs?.length) return;
    lines.push(`  ${title}:`);
    for (const r of rs) {
      lines.push(`    [${r.kind}] ${r.claim}`);
      for (const c of r.citations ?? []) {
        const now = c.version ? shaOf(dir, c.ref) : null;
        const state = !c.version ? "" : now === c.version ? " (unchanged)" : now ? " (CHANGED since cited)" : localFile(dir, c.ref) ? "" : " (GONE)";
        lines.push(`      cites ${c.ref}${c.locator ? ` at ${c.locator}` : ""}${c.version ? ` @${c.version.slice(0, 12)}` : ""}${state}${c.note ? ` - ${c.note}` : ""}`);
      }
    }
  };
  show("reasons", d.reasons);
  show(`approved on (frozen${d.provenance?.approved_at ? ` ${d.provenance.approved_at}` : ""})`, d.provenance?.reasons);
  if (!d.reasons?.length && !d.provenance?.reasons?.length) lines.push("  no reasons recorded");
  for (const c of changedReasons(dir, d)) lines.push(`  the reason you decided ${d.id} changed: ${c.ref}`);
  return lines;
}

