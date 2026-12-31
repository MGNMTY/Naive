// The lost sentences gate (D11, docs/master/D11-build-readiness/lost-sentences.md, LS-1 to LS-8): a pull request that
// rewrites a view of the master design loses no sentence of it without saying so.
//
//   node packages/daedalus/src/checks/check-lost-sentences.ts --base <ref> [--head <ref>] [--body <file>]
//   node packages/daedalus/scripts/preflight.ts --lost-sentences <number> --base <ref> --head <ref> [--repo <owner/name>]
//
// It compares every Markdown page of each view the change touches at the merge base with every page of that view at the
// head, sentence by sentence, so a sentence moved to a sibling page is not lost. A sentence is compared without its
// case, whitespace, line wrap, Markdown marks, link targets, list bullets and table pipes. A table row is read as one
// line of text, and a fenced block (a diagram, a code sample) counts as one sentence. Headings, HTML comments and,
// on the base side, generated blocks are not read.
//
// Each lost sentence needs one line under the body's heading `Lost sentences`: the sentence in double quotes or a
// prefix of its hash, then a reason: `moved <page of a view>`, `superseded <EE id>`, `corrected <what is right now>`
// or `duplicate <page that still says it>`. The first form reads those lines from a file (none given: no lines), and
// the second from the pull request on GitHub. A finding exits 1, and a git or GitHub read that fails exits 2.
//
// What it does not prove: that a reason is right, that a `duplicate` page says the same thing, or that a sentence kept
// word for word still sits where it makes sense. The verifier reads those. It does not read contracts, models or any
// other file that is not Markdown.

import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { partitionViewOf } from "../manifest.ts";
import { MASTER, viewId } from "./gap-tables.ts";
import { repository } from "../where.ts";

/** The reasons a line gives for a lost sentence. */
export const REASONS = ["moved", "superseded", "corrected", "duplicate"] as const;
export type Reason = (typeof REASONS)[number];

/** One sentence of a view at the merge base that no page of the view holds at the head. */
export interface Lost { readonly view: string; readonly key: string; readonly hash: string; readonly text: string }

/** One line under the heading `Lost sentences`: the sentence it names (its key, or a prefix of its hash), the reason
 *  (undefined when the word is none of the four) and what follows it. */
export interface Declared { readonly names: { readonly hash: string } | { readonly key: string }; readonly reason: Reason | undefined; readonly detail: string }

/** What the declared lines point at, read at the head: the text of each page that exists, and the decisions in force. */
export interface Facts { readonly pages: ReadonlyMap<string, string>; readonly inForce: ReadonlySet<string> }

/** One touched view: its pages at the merge base, and the pages they are compared with at the head. */
export interface Pair { readonly view: string; readonly base: readonly string[]; readonly head: readonly string[] }

/** What the gate derives at one run, never stored. It passes only when `failing` is empty. */
export interface Verdict { readonly state: "nothing lost" | "undeclared" | "declared"; readonly failing: readonly string[] }

/** The view a Markdown page sits in, at any depth below the view's folder, or null. Pure. */
export function viewOfPage(path: string): string | null {
  if (!path.startsWith(`${MASTER}/`) || !path.endsWith(".md")) return null;
  const inside = path.slice(MASTER.length + 1), [folder = "", ...rest] = inside.split("/");
  return partitionViewOf(inside)?.view ?? (rest.length === 0 ? null : viewId(folder));
}

/** A sentence's name in a report and in a line: the first 12 characters of the sha256 of its key. Pure. */
export const hashOf = (key: string): string => createHash("sha256").update(key).digest("hex").slice(0, 12);

const squeeze = (text: string): string => text.replace(/\s+/g, " ").trim();
/** Text with its link targets, code marks and emphasis marks gone. What a code span holds is kept as it is. Pure. */
const plain = (text: string): string => text
  .replace(/!?\[((?:[^[\]]|\[[^\]]*\])*)\]\([^)]*\)/g, "$1")
  .replace(/`([^`]*)`|\*+|(?<!\w)_+|_+(?!\w)/g, (_, code: string | undefined) => code ?? "");
/** What two sentences are compared by. Pure. */
const keyOf = (sentence: string): string => squeeze(sentence).toLowerCase().replace(/[\s.:;,!?]+$/, "");
/** A sentence ends at `.`, `!` or `?`, with any closing mark, before white space and anything but a lower case letter. */
const END = /(?<=[.!?]["')\]]*)\s+(?=[^a-z\s])/;
const BULLET = /^(?:[-*+]|\d+[.)])\s+/;
const GENERATED = /^<!--\s*generated:\S+\s+start\s*-->/;
const GENERATED_END = /^<!--\s*generated:\S+\s+end\s*-->/;

/** The sentences of a page, by key, each with its text. `generated: false` leaves out the blocks a generator owns. Pure. */
export function sentencesOf(text: string, read: { readonly generated: boolean } = { generated: true }): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  const keep = (sentence: string) => {
    const key = keyOf(sentence);
    if (/[\p{L}\p{N}]/u.test(key) && !out.has(key)) out.set(key, squeeze(sentence));
  };
  let paragraph: string[] = [];
  let fence: string[] | null = null;
  let until: RegExp | null = null;
  const flush = () => { for (const s of plain(paragraph.join(" ")).split(END)) keep(s); paragraph = []; };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (until) { if (until.test(line)) until = null; continue; }
    if (fence) {
      if (/^(?:```|~~~)/.test(line)) { keep(fence.join(" ")); fence = null; } else fence.push(line);
      continue;
    }
    if (/^(?:```|~~~)/.test(line)) { flush(); fence = [line]; continue; }
    if (line.startsWith("<!--")) {
      flush();
      if (GENERATED.test(line)) { if (!read.generated) until = GENERATED_END; } else if (!line.includes("-->")) until = /-->/;
      continue;
    }
    if (line === "" || /^#{1,6}\s/.test(line)) { flush(); continue; }
    if (line.startsWith("|")) { flush(); paragraph = [line.replaceAll("|", " ")]; flush(); continue; }
    if (BULLET.test(line)) flush();
    paragraph.push(line.replace(/^(?:>\s*)+/, "").replace(BULLET, ""));
  }
  if (fence) keep(fence.join(" "));
  flush();
  return out;
}

/** The sentences of the base pages of one view that none of the head pages holds, in the order they are read. Pure. */
export function lostSentences(view: string, base: readonly string[], head: readonly string[]): Lost[] {
  const kept = new Set(head.flatMap((t) => [...sentencesOf(t).keys()]));
  const was = new Map(base.flatMap((t) => [...sentencesOf(t, { generated: false })]));
  return [...was].filter(([key]) => !kept.has(key)).map(([key, text]) => ({ view, key, hash: hashOf(key), text }));
}

/**
 * The views to compare, from the paths changed and the Markdown paths at both ends. A view is found by its id, so a
 * renamed folder that keeps its id is the same view. A view whose id is gone at the head is compared with the views
 * that are new there, so a renamed or split view loses only what no new folder holds. A new view loses nothing. Pure.
 */
export function pairsOf(changed: readonly string[], atBase: readonly string[], atHead: readonly string[]): Pair[] {
  const byView = (paths: readonly string[]) => {
    const out = new Map<string, string[]>();
    for (const p of paths) { const v = viewOfPage(p); if (v !== null) out.set(v, [...(out.get(v) ?? []), p]); }
    return out;
  };
  const base = byView(atBase), head = byView(atHead);
  const fresh = [...head].filter(([v]) => !base.has(v)).flatMap(([, paths]) => paths);
  return [...byView(changed).keys()].sort().flatMap((view) => {
    const was = base.get(view);
    return was === undefined ? [] : [{ view, base: was, head: head.get(view) ?? fresh }];
  });
}

const HEADING = /^#{1,6}\s/;
const LOST = /^#{1,6}\s+Lost sentences\s*#*\s*$/i;
/** A line: an optional list mark, the sentence in double quotes or its hash, the reason word, then its detail. The
 *  quoted sentence ends at the first quote a reason follows, so either side may hold quotes of its own. */
const LINE = new RegExp(`^(?:[-*+]\\s+)?(?:"(.+?)"(?=\\s*[:,]?\\s+\`?(?:${REASONS.join("|")})\\b)|"(.+)"|\`?([0-9a-f]{8,12})\`?)\\s*[:,]?\\s+\`?([a-z]+)\`?\\s*[:,.]?\\s*(.*)$`, "i");

/** The lines of a pull request body under the heading `Lost sentences`, up to the next heading. Pure. */
export function declaredIn(body: string): Declared[] {
  const out: Declared[] = [];
  let inside = false;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (HEADING.test(line)) { inside = LOST.test(line); continue; }
    const m = inside ? LINE.exec(line) : null;
    if (!m) continue;
    const [, sentence, other, hash = "", word = "", detail = ""] = m;
    const quoted = sentence ?? other;
    out.push({
      names: quoted === undefined ? { hash: hash.toLowerCase() } : { key: keyOf(plain(quoted)) },
      reason: REASONS.find((r) => r === word.toLowerCase()),
      detail: detail.trim(),
    });
  }
  return out;
}

/** The page or decision a detail starts with (after an optional to, by or of), without backticks and a closing mark. Pure. */
const targetOf = (detail: string): string => (detail.replace(/^(?:to|by|of)\s+/i, "").split(/\s+/)[0] ?? "").replace(/^`|[`,:;.]+$/g, "");

/** What is wrong with the line that names a lost sentence, or null. Pure. */
function wrongWith(l: Lost, d: Declared, facts: Facts): string | null {
  const target = targetOf(d.detail), page = facts.pages.get(target);
  switch (d.reason) {
    case undefined: return `its line gives none of ${REASONS.join(", ")}`;
    case "corrected": return /[A-Za-z]/.test(d.detail) ? null : "its line says corrected and does not say what is right now";
    case "superseded": return facts.inForce.has(target) ? null : `its line says superseded by ${target || "nothing"}, which is no decision in force at the head`;
    case "duplicate": return page !== undefined ? null : `its line says duplicate of ${target || "nothing"}, which is no Markdown page at the head`;
    case "moved": return viewOfPage(target) !== null && page !== undefined && sentencesOf(page).has(l.key) ? null : `its line says moved to ${target || "nothing"}, which is no page of a view that holds the sentence at the head`;
  }
}

/** The gate (LS-1, LS-3, LS-4): every lost sentence has a line whose reason holds. A line that names no lost sentence
 *  is ignored, a hash prefix that names two names neither, and the first line that names a sentence is read. Pure. */
export function gateOf(lost: readonly Lost[], lines: readonly Declared[], facts: Facts): Verdict {
  const hashes = new Set(lost.map((l) => l.hash));
  const fullOf = (prefix: string): string | undefined => {
    const found = [...hashes].filter((h) => h.startsWith(prefix));
    return found.length === 1 ? found[0] : undefined;
  };
  const read = new Map<string, Declared>();
  for (const d of lines) {
    const hash = "hash" in d.names ? fullOf(d.names.hash) : hashOf(d.names.key);
    if (hash !== undefined && !read.has(hash)) read.set(hash, d);
  }
  const failing = lost.flatMap((l) => {
    const d = read.get(l.hash);
    const wrong = d === undefined ? "no line under Lost sentences" : wrongWith(l, d, facts);
    return wrong === null ? [] : [`${l.view} ${l.hash} "${l.text.length > 200 ? `${l.text.slice(0, 200)}...` : l.text}": ${wrong}`];
  });
  return { state: failing.length > 0 ? "undeclared" : lost.length > 0 ? "declared" : "nothing lost", failing };
}

/** What a run prints. Pure. */
export function verdictLines(lost: readonly Lost[], v: Verdict): string[] {
  const perView = [...new Set(lost.map((l) => l.view))].map((view) => `${view} ${lost.filter((l) => l.view === view).length}`).join(", ");
  const count = lost.length === 0 ? v.state : `${v.state}, ${lost.length} sentence(s) of the design gone from their view (${perView})`;
  if (v.failing.length === 0) return [`pass  lost sentences: ${count}`];
  return [`FAIL  lost sentences: ${count}`, ...v.failing.map((f) => `  ${f}`),
    "  Put each one back, or give it a line in the pull request's body under a heading Lost sentences: its hash, then moved <page of a view>, superseded <EE id>, corrected <what is right now> or duplicate <page that still says it>."];
}

const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runProcess({ feature: "lost-sentences", command: "git", args, cwd: root });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
const names = (listed: string): string[] => listed.split("\0").filter(Boolean);
const Status = Schema.fromJsonString(Schema.Struct({ status: Schema.String }));

/** One run of the gate over a change, with the body that declares its lost sentences. Reads git and writes nothing. */
export const lostSentencesGate = Effect.fn("lostSentencesGate")(function* (root: string, base: string, head: string, body: string) {
  const from = (yield* git(root, ["merge-base", base, head])).trim();
  // Without --no-renames a moved page would be listed at its new path alone, and its old view would go unread.
  const changed = names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", from, head, "--", `${MASTER}/`]));
  const pagesAt = (ref: string) => git(root, ["ls-tree", "-r", "-z", "--name-only", ref, "--", `${MASTER}/`]).pipe(Effect.map(names));
  const textsAt = (ref: string, paths: readonly string[]) => Effect.forEach(paths, (p) => git(root, ["show", `${ref}:${p}`]), { concurrency: 8 });
  const lost: Lost[] = [];
  for (const pair of pairsOf(changed, yield* pagesAt(from), yield* pagesAt(head))) {
    lost.push(...lostSentences(pair.view, yield* textsAt(from, pair.base), yield* textsAt(head, pair.head)));
  }
  const lines = declaredIn(body);
  const pages = new Map<string, string>();
  const inForce = new Set<string>();
  const tracked = new Set(lost.length === 0 ? [] : names(yield* git(root, ["ls-tree", "-r", "-z", "--name-only", head])));
  for (const d of lost.length === 0 ? [] : lines) {
    const target = targetOf(d.detail);
    if ((d.reason === "moved" || d.reason === "duplicate") && target.endsWith(".md") && tracked.has(target)) pages.set(target, yield* git(root, ["show", `${head}:${target}`]));
    const decision = `docs/decisions/${target}.json`;
    if (d.reason === "superseded" && /^EE-\d+$/.test(target) && tracked.has(decision)) {
      const { status } = yield* Schema.decodeUnknownEffect(Status)(yield* git(root, ["show", `${head}:${decision}`])).pipe(
        Effect.mapError((e) => new CannotRun({ message: `${decision}: ${e.message}` })));
      if (status === "in-force") inForce.add(target);
    }
  }
  return { lost, verdict: gateOf(lost, lines, { pages, inForce }) };
});

if (import.meta.url === startedAs()) {
  const root = repository();
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  await runMain(Effect.gen(function* () {
    const base = flag("--base"), file = flag("--body");
    if (base === undefined) return yield* new Refused({ rule: "usage", message: "name the base with --base", hint: "node packages/daedalus/src/checks/check-lost-sentences.ts --base <ref> [--head <ref>] [--body <file>]" });
    const body = file === undefined ? "" : yield* (yield* Files).readText(resolve(file)).pipe(Effect.mapError((e) => new CannotRun({ message: `${file}: ${e.message}` })));
    const r = yield* lostSentencesGate(root, base, flag("--head") ?? "HEAD", body);
    if (handOver(r.verdict.failing, `${r.lost.length} sentence(s) of the design gone from their view`)) return;
    for (const line of verdictLines(r.lost, r.verdict)) console.log(line);
    if (r.verdict.failing.length > 0) process.exitCode = 1;
  }));
}
