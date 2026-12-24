// A change that waits for a person, in plain words: what it changes, who wrote it and from which records. Pure.
// The page and the terminal show this same view, and a passkey signs its hash, so what was approved is what was seen.
import { canon, type Read, sha256, type Value } from "../../store/postgres/records.ts";

export type Field = { readonly field: string; readonly was: readonly string[] | null; readonly now: readonly string[] | null };
/** A record the change says it was written from. This person may not be allowed to see it, and an AI may name one that never was. */
export type Source = { readonly is: "seen"; readonly kind: string; readonly name: string; readonly was: number; readonly now: number } | { readonly is: "hidden" } | { readonly is: "missing"; readonly name: string };
export type Standing =
  | { readonly is: "waits" }
  /** The record changed after this was written, so it can only be turned down. */
  | { readonly is: "moved" }
  | { readonly is: "answered"; readonly answer: "yes" | "no"; readonly by: string; readonly at: string; readonly why: string | null };
export type View = {
  readonly draft: string;
  readonly business: string;
  readonly kind: string;
  readonly name: string;
  readonly isNew: boolean;
  readonly changes: readonly Field[];
  readonly same: readonly Field[];
  readonly wroteBy: string;
  readonly at: string;
  readonly from: readonly Source[];
  readonly standing: Standing;
  /** Why this person cannot answer it, or null when they can. */
  readonly notYours: string | null;
  /** The hash of the change itself, its writer and its sources: what the person saw. */
  readonly seen: string;
};
export type Waiting = Pick<View, "draft" | "business" | "kind" | "name" | "isNew" | "wroteBy" | "at">;

/** What the tables hold about a draft, for one person. */
export type Held = {
  readonly draft: string; readonly business: string; readonly type: string; readonly id: string; readonly base: number; readonly now: number;
  readonly value: Value; readonly current: Value | null; readonly person: string; readonly via: string | null; readonly at: string;
  readonly verdict: "yes" | "no" | null; readonly by: string | null; readonly decided_at: string | null; readonly why: string | null;
  readonly may: boolean; readonly own: boolean; readonly other: boolean;
};
export type HeldSource = Read & { readonly may: boolean; readonly newest: number; readonly value: Value | null };

/** Characters that show nothing or turn text around, so a writer could hide words or fake a line with them. */
const UNSEEN = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u00AD\u061C\u200B\u200E\u200F\u2028-\u202E\u2060-\u206F\uFEFF\uFFF9-\uFFFB\u{E0000}-\u{E007F}]/gu;
/** Text as a person can trust their eyes with it: every character that would not show is written out. */
export const plain = (text: string): string => text.replaceAll("\r\n", "\n").replace(UNSEEN, (c) => `[U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}]`);

const words = (key: string): string => { const w = plain(key).replace(/[_-]+/g, " "); return `${w.slice(0, 1).toUpperCase()}${w.slice(1)}`; };
const isObject = (v: unknown): v is Value => typeof v === "object" && v !== null && !Array.isArray(v);
/** A value as lines a person reads: one for each item of a list, and one for each part of a group. */
const linesOf = (v: unknown): readonly string[] => {
  if (Array.isArray(v)) return v.length ? v.flatMap((x) => (isObject(x) ? [linesOf(x).join("\n")] : linesOf(x))) : ["(an empty list)"];
  if (isObject(v)) return Object.entries(v).map(([k, x]) => `${words(k)}: ${linesOf(x).join(", ")}`);
  if (typeof v === "boolean") return [v ? "Yes" : "No"];
  return [v === null || v === "" ? "(empty)" : plain(String(v))];
};
export const nameOf = (id: string, value: Value | null): string => plain([value?.["name"], value?.["title"]].find((x): x is string => typeof x === "string" && x.trim() !== "") ?? id);
export const writerOf = (d: { readonly person: string; readonly via: string | null }): string => plain(d.via === null ? d.person : `${d.person}, through ${d.via}`);

/** What a person sees of a draft. `kindOf` gives a record type its plain name. */
export const viewOf = (d: Held, sources: readonly HeldSource[], kindOf: (_type: string) => string): View => {
  const was = d.current ?? {}, all = [...new Set([...Object.keys(d.value), ...Object.keys(was)])];
  const fields = all.map((key) => ({ equal: canon(was[key]) === canon(d.value[key]), field: words(key), was: key in was ? linesOf(was[key]) : null, now: key in d.value ? linesOf(d.value[key]) : null }));
  const pick = (equal: boolean): readonly Field[] => fields.filter((f) => f.equal === equal).map(({ field, was, now }) => ({ field, was, now }));
  const shown = {
    draft: d.draft, business: plain(d.business), kind: kindOf(d.type), name: nameOf(d.id, d.value), isNew: d.base === 0, changes: pick(false), same: pick(true), wroteBy: writerOf(d), at: d.at,
    from: sources.map((s): Source => (!s.may ? { is: "hidden" } : s.value === null ? { is: "missing", name: plain(`${s.type} ${s.id}, version ${s.n}`) } : { is: "seen", kind: kindOf(s.type), name: nameOf(s.id, s.value), was: s.n, now: s.newest })),
  };
  return {
    ...shown,
    standing: d.verdict !== null ? { is: "answered", answer: d.verdict, by: plain(d.by ?? ""), at: d.decided_at ?? "", why: d.why === null ? null : plain(d.why) } : d.now !== d.base ? { is: "moved" } : { is: "waits" },
    notYours: !d.may ? "Somebody else decides this. You may read it." : d.own && d.other ? "You wrote this yourself, and somebody else may approve it, so they decide." : null,
    seen: sha256(canon({ ...shown, type: d.type, id: d.id, value: d.value, base: d.base, now: d.now })),
  };
};
