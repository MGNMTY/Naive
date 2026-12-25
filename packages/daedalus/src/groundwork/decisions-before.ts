// Which earlier decisions a design has to answer, worked out from its own words (pstack's `why`, as code).
// A person who forgets a decision cannot be asked to list it, so the list is never theirs to write: each statement of the
// design is scored against each in-force decision with BM25 (Robertson and Zaragoza 2009, k1 1.2 and b 0.75), a decision
// keeps its best score from any one statement, and the first ASKED are put to them. Pure.
//
// Why one statement at a time. Scored on all its words at once, the first real design (137 requirements) put the decision
// it breaks 80th, because the rest of its words drowned the one that mattered.
//
// Why fifteen. On main at 2cb2efce, 37 decisions replace or narrow an earlier one whose text we still have. Asked with the
// new decision's sentences, the earlier one was in the first fifteen 33 times, and 32 times with that design's 137
// requirements added as noise (scored at once: 33 and 15). A new decision often repeats the old one's words, so a design may do worse.
// What is not in the fifteen is not found.

export interface Decided { readonly id: string; readonly decision: string }

export const ASKED = 15;
const K1 = 1.2, B = 0.75;
const STOP = new Set("a an the and or of to in on is are be it its as by for with that this not no from at one each which who what when so than then only may never any all has have had was were does do did but if can must into out up their they them he his we our us you your there these those".split(" "));
const ENDINGS = ["ations", "ation", "ings", "ing", "ies", "ied", "ers", "ed", "es", "er", "s", "e"];

/** A word without its ending, so "contacts" and "contacted" meet. Pure. */
const stem = (w: string): string => { const e = ENDINGS.find((x) => w.endsWith(x) && w.length - x.length >= 4); return e ? w.slice(0, -e.length) : w; };

/** The words of a text that tell it apart: no ids, numbers or common words, and a name such as contact_detail or contactDetail as its parts. Pure. */
export const wordsOf = (text: string): string[] =>
  text.replace(/EE-\d+|cmsg_\w+|\d+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !STOP.has(w)).map(stem);

/** The decisions any one of these statements is nearest to, nearest first, at most `most`. One that shares no word is left out. Pure. */
export function nearest(statements: readonly string[], decisions: readonly Decided[], most: number = ASKED): Decided[] {
  const docs = decisions.map((d) => {
    const words = wordsOf(d.decision), count = new Map<string, number>();
    for (const w of words) count.set(w, (count.get(w) ?? 0) + 1);
    return { d, count, length: words.length };
  });
  const average = docs.reduce((n, x) => n + x.length, 0) / Math.max(docs.length, 1);
  const holding = new Map<string, number>();
  for (const x of docs) for (const w of x.count.keys()) holding.set(w, (holding.get(w) ?? 0) + 1);
  const score = (x: (typeof docs)[number], asked: ReadonlySet<string>): number => {
    let s = 0;
    for (const w of asked) {
      const n = x.count.get(w);
      if (n) s += Math.log(1 + (docs.length - holding.get(w)! + 0.5) / (holding.get(w)! + 0.5)) * n * (K1 + 1) / (n + K1 * (1 - B + B * x.length / average));
    }
    return s;
  };
  const each = statements.map((s) => new Set(wordsOf(s)));
  return docs.map((x) => ({ d: x.d, s: each.reduce((best, asked) => Math.max(best, score(x, asked)), 0) })).filter((x) => x.s > 0).toSorted((a, b) => b.s - a.s || a.d.id.localeCompare(b.d.id)).slice(0, most).map((x) => x.d);
}
