// Strategy 1.1.1 "Assess the external environment": the template every other program follows (B15, EE-340).
// packages/naive/importers/generate-programs.ts wrote its skeleton from the element tree; its guards, checks, tasks and prompts are
// written here by pull request. Once written this file is source, and the generator never writes it again.
//
// Six activities run. Four cannot open yet, and each says why: 1.1.1.6, 1.1.1.7 and 1.1.1.9 write something no record
// type holds (environmental factors, social and cultural changes, a count of the customer), and a record type for
// each is B7's to name. Until one exists their guard is unwritten, so a run ends waiting on them by name and never
// writes their findings into a record that does not fit.

import { e1_1_1 } from "./element.ts";
import { predictNextMoveRule } from "./1.1.1.2-analyze-and-evaluate-competition/new-signals.ts";
import { identifySocialAndCulturalChangesRule } from "./1.1.1.7-identify-social-and-cultural-changes/identify-social-and-cultural-changes.ts";
import { identifySocialAndCulturalChangesCheckCitationsRule } from "./heard-since-last-run.ts";
import type { Search } from "../../../../engine/program/search.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { citationProblem, citedUrls, unreadUrls } from "../../../../engine/program/sources.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { ExitCriteria } from "../../../../records/types/exit-criteria.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import {
  activity, allOf, anyOf, asWhen, both, every, has, judged, met, process, task, unchecked, unwritten,
  type Check, type Facts, type Rec,
} from "../../../../engine/program/program.ts";

/** Where each record type this process names is kept, worked out from the type. */
const COMPETITORS = placeOf(Competitor), INDUSTRIES = placeOf(IndustryAnatomy), ICPS = placeOf(Icp), PROBLEMS = placeOf(ValidationProblem);

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  identifyCompetitors: {
    id: "identifyCompetitors",
    text: "Read the problem record and each customer profile, then list every company that serves the same customer with an offering that could replace the venture's. Write one competitor record each, of kind competitor, with its domain, offering, who it is for, its published price and every public source with the date you read it. If none of the pages Naive found names such a company, answer with an empty array.",
  },
  noneFound: {
    id: "noneFound",
    text: "Read the problem record and each customer profile. If you found no company that serves this customer with an offering that could replace the venture's, answer with one research synthesis of id competitors-none-found and status in-review, since a person reviews it next: the question you set out to answer, one finding with confidence low, the conclusion and what the searches cannot rule out in limitations. Leave searches out: code fills them in from the searches Naive ran. If you found any such company, answer with an empty array.",
  },
  confirmNoneFound: {
    id: "confirmNoneFound",
    text: "No competitor was found for this customer. Read the searches in the research synthesis and confirm that none exists, or reject it if you know of one.",
  },
  claimsCited: {
    id: "claimsCited",
    text: "Do the pages this competitor record cites say what the record claims: what it offers, who it is for, its price, and what it does? A claim in other words than the page's counts as said. A claim no page says, or that a page contradicts, does not.",
  },
  fillDoes: {
    id: "fillDoes",
    text: "For each competitor record, fill does and does_not against the venture's product as the product record describes it today, and keep every other field as it is. Mark in notes every claim that rests only on the competitor's own words.",
  },
  identifyAlternatives: {
    id: "identifyAlternatives",
    text: "List what the customer does today in place of the venture's offering, a spreadsheet or a person hired and doing nothing included, from the interview records. Write each as a competitor record of kind alternative, with basis interview when an interview names it and guess when none does.",
  },
  economicTrends: {
    id: "economicTrends",
    text: "Read public figures for what this customer spends and what it costs a new entrant to reach them. Answer with the industry record, every field kept, and its buyer_power, capital_intensity and time_to_revenue_days cells written with the status known or estimated, the date each value was true (valid_from) and its source in evidence or note.",
  },
  regulation: {
    id: "regulation",
    text: "List the laws, licences, filings and standards that bear on selling this offering to this customer in this place. Answer with the industry record, every field kept, and its regulation cell written as none, light, licensed or heavy with the date and the source behind it. Name in the cell's note anything that reads as an obligation the venture has not met.",
  },
  raiseObligations: {
    id: "raiseObligations",
    text: "Read each industry record's regulation cell. For each law, licence, filing or standard it names that the venture has not yet met, write one request of status requested, wants obligation, from 1.1.1.5, about naming the duty and who imposes it in plain words, and basis the industry record as industries/<id>. If the cell names none, answer with an empty array. Do not judge whether the venture complies: name the duty and leave that to risk and compliance.",
  },
  namesObligation: {
    id: "namesObligation",
    text: "Does this industry record's regulation cell, its note included, name a law, licence, filing or standard that the venture has not yet met?",
  },
  technologies: {
    id: "technologies",
    text: "List the technologies that could build this offering more cheaply, replace it outright or become a dependency. Answer with the industry record, every field kept, and its clockspeed and threat_of_substitutes cells written with the status, the date and the evidence behind each.",
  },
  intellectualProperty: {
    id: "intellectualProperty",
    text: "List the patents, marks and licences the venture holds or would infringe and the ones competitors hold. Answer with the industry record, every field kept, and its threat_of_entrants cell written from how far that keeps a new entrant out, with the date and the source. Do not judge infringement: name it in the cell's note.",
  },
  raiseInfringements: {
    id: "raiseInfringements",
    text: "Read each industry record's threat_of_entrants cell. For each patent, mark or licence its note says the venture might infringe, write one request of status requested, wants risk, from 1.1.1.10, about naming the right, who holds it and what of the venture's might touch it, and basis the industry record as industries/<id>. If the note names none, answer with an empty array. Do not judge infringement.",
  },
  namesInfringement: {
    id: "namesInfringement",
    text: "Does this industry record's threat_of_entrants cell, its note included, name a patent, mark or licence the venture might infringe?",
  },
} as const;

const text = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
const list = (v: unknown): boolean => Array.isArray(v) && v.length > 0;
const isAlternative = (r: Rec): boolean => r.value.kind === "alternative";

/** What a search is about: every customer profile and the problem, in the words the records hold. No field about a person is read. Pure. */
const aim = (f: Facts, look: string, objective: string): Search | null => {
  const said = (type: string, field: string): string => (f.records.get(type) ?? []).map((r) => r.value[field]).filter((x): x is string => typeof x === "string" && x.trim().length > 0).join("; ");
  const who = said(ICPS, "who"), problem = said(PROBLEMS, "statement");
  return who ? { query: `${look} for ${who}${problem ? `: ${problem}` : ""}`.slice(0, MOST_WORDS), objective } : null;
};
/** The longest search, in characters: the shortest limit of the services Naive searches with, less a margin. */
const MOST_WORDS = 400;
const toOneCell = "Prefer official, dated pages that state a figure or a rule. Leave out opinion and marketing.";

/** The research synthesis 1.1.1.1 writes when it finds no competitor (B16 5.2, E1). */
export const NONE_FOUND = "competitors-none-found";
const competitorsOf = (f: Facts): readonly Rec[] => (f.records.get(COMPETITORS) ?? []).filter((r) => !isAlternative(r));

/** A competitor no page has proved yet: kept, and marked so wherever it is read (WS-8). */
const isGuess = (r: Rec): boolean => r.value.basis === "guess";
const guessesIn = (f: Facts): readonly string[] => competitorsOf(f).filter(isGuess).map((r) => r.id);

/** What is missing from one competitor record of kind competitor, or null. Alternatives are 1.1.1.3's. */
const competitorProblem = (r: Rec): string | null => {
  if (isAlternative(r)) return null;
  const missing = ["domain", "offering", "for"].filter((f) => !text(r.value[f]));
  const sources = Array.isArray(r.value.sources) ? r.value.sources as { read?: unknown }[] : [];
  if (!sources.length || sources.some((s) => !text(s.read))) missing.push("a source with the date it was read");
  if (missing.length) return `missing ${missing.join(", ")}`;
  return isGuess(r) ? null : citationProblem(r.value);
};

/** Every competitor the judge read has all its claims cited, or is marked a guess. */
const citedOrGuess: Check = (() => {
  const all = judged("1.1.1.1.N2", "cited");
  return { ...all, says: `${all.says}, or it is marked a guess`, check: (f) => {
    const guesses = guessesIn(f), said = f.verdicts.get("1.1.1.1.N2");
    if (!said?.size) return all.check(f);
    return all.check({ ...f, verdicts: new Map([...f.verdicts, ["1.1.1.1.N2", new Map([...said].map(([id, a]) => [id, guesses.includes(id) ? "cited" : a]))]]) });
  } };
})();

/** Competitors found: at least one record of kind competitor, each complete, and each one judged cited or marked a guess, which lowers the grade. */
const competitorsFound: Check = (() => {
  const each = allOf(
    every(COMPETITORS, "names its domain, offering, who it is for, and a source with the date it was read, each page read and hashed and unchanged since or the competitor marked a guess", competitorProblem),
    citedOrGuess,
  );
  return {
    says: `at least one competitor, ${each.says}`,
    reads: each.reads,
    check: (f) => {
      if (!competitorsOf(f).length) return { ok: false, why: "no record of kind competitor was found" };
      const v = each.check(f), guesses = guessesIn(f);
      return v.ok && guesses.length ? { ...v, lowers: `no page proves ${guesses.join(", ")}, so ${guesses.length === 1 ? "it is a guess" : "they are guesses"}` } : v;
    },
  };
})();

/**
 * None found (E1): no record of kind competitor, and the none-found research synthesis names at least one search and is
 * approved by a person. It passes graded lower: a true "none" is an answer, but a weaker one than a competitor read.
 */
const noneFound: Check = {
  says: "none found, with its searches, approved by a person",
  reads: [COMPETITORS, "validation/research-syntheses"],
  check: (f) => {
    if (competitorsOf(f).length) return { ok: false, why: "competitor records exist, so none found does not apply" };
    const s = (f.records.get("validation/research-syntheses") ?? []).find((r) => r.id === NONE_FOUND);
    if (!s) return { ok: false, why: `no research synthesis ${NONE_FOUND} records the searches` };
    if (!list(s.value.searches)) return { ok: false, why: `${NONE_FOUND} names no search` };
    if (s.value.status !== "approved") return { ok: false, why: `${NONE_FOUND} is not approved by a person` };
    return { ok: true, why: `no competitor found in ${(s.value.searches as unknown[]).length} searches, approved by a person`, lowers: "no competitor was found; a person confirmed the searches" };
  },
};

/** Competitors found, or none found. Where a competitor stands, only what is wrong with the competitors is said. */
const foundOrNone: Check = (() => {
  const either = anyOf(competitorsFound, noneFound);
  return { ...either, check: (f) => (competitorsOf(f).length ? competitorsFound : either).check(f) };
})();

/** The site a company's domain names, without what differs between two ways to write it. Pure. */
const siteOf = (r: Rec): string => text(r.value.domain) ? String(r.value.domain).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0]! : "";
/** Refuses a draft of a company that another record names already, so no company is kept twice. */
const sameCompany = (d: Rec, f: Facts, answer: readonly Rec[]): string | null => {
  const site = siteOf(d), first = answer.findIndex((x) => siteOf(x) === site);
  if (!site) return null;
  const other = (f.records.get(COMPETITORS) ?? []).find((r) => r.id !== d.id && siteOf(r) === site) ?? (answer.indexOf(d) > first ? answer[first] : undefined);
  return other && other.id !== d.id ? `${d.id} is the company ${other.id} already names (${site}), so write ${other.id} again or leave it out` : null;
};
const valuesOf = (f: Facts, type: string): readonly unknown[] => (f.records.get(type) ?? []).map((r) => r.value);

/**
 * A named finding is never silent (E5, E7): wherever the judge task answered yes for a record, a request this activity
 * raised for the owner's record type must exist. The model only answers whether the cell names one; code decides.
 */
const requested = (judge: string, from: string, wants: string, what: string): Check => ({
  says: `every industry the judge says names ${what} has a request for ${wants} from ${from}`,
  reads: ["operations/requests"],
  check: (f) => {
    const named = [...(f.verdicts.get(judge) ?? [])].filter(([, a]) => a === "yes").map(([id]) => id);
    const ours = (f.records.get("operations/requests") ?? []).filter((r) => r.value.from === from && r.value.wants === wants);
    const silent = named.filter((id) => !ours.some((r) => Array.isArray(r.value.basis) ? (r.value.basis as unknown[]).includes(`industries/${id}`) : false));
    return silent.length
      ? { ok: false, why: `${silent.join(", ")} name${silent.length === 1 ? "s" : ""} ${what} and no request for ${wants} from ${from} has it as its basis` }
      : { ok: true, why: named.length ? `${ours.length} request${ours.length === 1 ? "" : "s"} for ${wants} cover the ${named.length} industr${named.length === 1 ? "y" : "ies"} naming ${what}` : `no industry names ${what}` };
  },
});

/** The check that every named industry cell is known or estimated, dated, and carries its source. */
const cells = (...names: readonly string[]): Check => every(INDUSTRIES, `has ${names.join(", ")} known or estimated, dated and sourced, each cited page read and hashed and unchanged since`, (r) => {
  const c = (r.value.cells ?? {}) as Record<string, { status?: unknown; valid_from?: unknown; note?: unknown; evidence?: unknown } | undefined>;
  const off = names.filter((n) => {
    const cell = c[n];
    return !cell || (cell.status !== "known" && cell.status !== "estimated") || !text(cell.valid_from) || (!text(cell.note) && !list(cell.evidence));
  });
  if (off.length) return `${off.join(", ")} not known or estimated with a date and a source`;
  // E8: a cell whose cited page is unread, or changed since it was read, is stale until it is drafted again.
  const stale = names.flatMap((n) => { const why = citationProblem(c[n]); return why ? [`${n}: ${why}`] : []; });
  return stale.length ? stale.join("; ") : null;
});

/**
 * Porter's rivalry from how many competitors chase the venture's customer: low at one or none, medium at two to four,
 * high at five or more. The cut points are an unvalidated prior, kept here so a pull request moves them.
 */
export const rivalryOf = (count: number): "low" | "medium" | "high" => count <= 1 ? "low" : count <= 4 ? "medium" : "high";

/** Each industry record with its rivalry cell worked out from the competitor records. Pure. */
const computeRivalry = (records: ReadonlyMap<string, readonly Rec[]>, today: string): readonly Rec[] => {
  const n = (records.get(COMPETITORS) ?? []).filter((r) => !isAlternative(r)).length;
  return (records.get(INDUSTRIES) ?? []).map((r) => ({
    id: r.id,
    value: { ...r.value, cells: { ...(r.value.cells as object), rivalry: { status: "estimated", value: rivalryOf(n), valid_from: today, note: `${n} competitor record${n === 1 ? "" : "s"} chase the venture's customer` } } },
  }));
};

/** Every alternative whose basis is interview but whose name no interview record holds, marked a guess. Pure. */
const computeGuesses = (records: ReadonlyMap<string, readonly Rec[]>): readonly Rec[] => {
  const heard = (records.get("validation/interviews") ?? []).map((r) => JSON.stringify(r.value).toLowerCase());
  return (records.get(COMPETITORS) ?? [])
    .filter((r) => isAlternative(r) && r.value.basis === "interview")
    .filter((r) => !heard.some((h) => [r.id, r.value.name].some((x) => typeof x === "string" && h.includes(x.toLowerCase().replace(/-/g, " ")))))
    .map((r) => ({ id: r.id, value: { ...r.value, basis: "guess" } }));
};

/** Every competitor with a page no code could read, marked a guess (WS-8), and every guess whose pages have been read since, marked as resting on them. What an interview said stands. Pure. */
const computeProved = (records: ReadonlyMap<string, readonly Rec[]>): readonly Rec[] => (records.get(COMPETITORS) ?? [])
  // A page that changed since it was read is not a guess: its claim is stale, and it is drafted again.
  .filter((r) => !isAlternative(r) && r.value.basis !== "interview" && !/changed since/.test(citationProblem(r.value) ?? ""))
  .flatMap((r) => {
    const proved = citedUrls(r.value).length > 0 && !unreadUrls(r.value).length;
    return proved === isGuess(r) ? [{ id: r.id, value: { ...r.value, basis: proved ? "public-source" : "guess" } }] : [];
  });

/** The try of 1.1.1.1 after which a claim no page backs is kept as a guess: the first refusal is given back to be put right. */
const LAST_CHANCE = 2;
/** Every competitor the check still refuses once it had its chance to be put right, marked a guess (WS-8). Pure. */
const computeRefused = (f: Facts): readonly Rec[] => (f.tried?.get("1.1.1.1") ?? 1) < LAST_CHANCE ? [] : competitorsOf(f)
  .filter((r) => !isGuess(r) && r.value.basis !== "interview" && f.verdicts.get("1.1.1.1.N2")?.get(r.id) === "uncited")
  .map((r) => ({ id: r.id, value: { ...r.value, basis: "guess" } }));

/** What the model writes of the synthesis that records a search for competitors that found none. Code fills its searches in. */
const NONE_FOUND_FIELDS = ["id", "status", "question", "findings", "conclusion", "limitations"] as const;
/** The one research synthesis this process writes. 1.1.2 names its own differently, so neither changes the other's. */
const OURS = { ids: [NONE_FOUND] } as const;
/** What the model writes of a request it raises. */
const REQUEST_FIELDS = ["id", "wants", "about", "from", "basis", "raised", "status"] as const;

export const program = process(e1_1_1, {
  title: "Assess the external environment",
  // A test from the competitor review: whether new competitor signals arrived. It guards predicting a competitor's next
  // move, which is a task 1.1.1.2 does not hold yet, so it stays with the process until that task is written.
  unplaced: [predictNextMoveRule],
  inputs: [
    { type: PROBLEMS, required: true },
    { type: ICPS, required: true },
    { type: "validation/interviews", required: false },
    { type: "product", required: false },
  ],
  activities: {
    "1.1.1.1": activity({
      title: "Identify competitors",
      entry: has(PROBLEMS, ICPS),
      exit: foundOrNone,
      tasks: {
        "1.1.1.1.N1": task.worker.generate({ title: "Draft competitor records", reads: [PROBLEMS, ICPS], writes: COMPETITORS, schema: "competitor.schema.json", prompt: prompts.identifyCompetitors, refuse: sameCompany, search: (f) => aim(f, "companies and products", "Find companies that sell something this customer could use in place of ours. Prefer each company's own site and its pricing page. Leave out articles that list many companies.") }),
        "1.1.1.1.N6": task.code.sources({ title: "Read and hash the pages each competitor cites", of: [COMPETITORS] }),
        "1.1.1.1.N7": task.code.compute({ title: "Mark as a guess every competitor no page proves", reads: [Competitor], act: modify(Competitor, ["basis"]), compute: (f) => computeProved(f.records) }),
        "1.1.1.1.N2": task.worker.judge({ title: "Check every claim cites a source", judges: COMPETITORS, question: prompts.claimsCited, answers: ["cited", "uncited"], pages: { unread: "uncited" } }),
        "1.1.1.1.N8": task.code.compute({ title: "Mark as a guess every competitor the check still refuses", reads: [Competitor], act: modify(Competitor, ["basis"]), compute: computeRefused }),
        "1.1.1.1.N3": task.hole("Learn the venture's strategy", "intake carried from strategy/intake; tasks not written yet"),
        "1.1.1.1.N4": task.worker.generate({ title: "Record the searches when no competitor is found", reads: [ValidationProblem, Icp], act: create(ResearchSynthesis, "id", OURS), fills: NONE_FOUND_FIELDS, prompt: prompts.noneFound,
          each: (f) => competitorsOf(f).length ? [] : [{ inputs: { [PROBLEMS]: valuesOf(f, PROBLEMS), [ICPS]: valuesOf(f, ICPS) } }],
          finish: (d, f) => ({ ...d, value: { ...d.value, searches: (f.searched ?? []).filter((s) => s.task === "1.1.1.1.N1").map(({ task: _task, ...s }) => s) } }) }),
        "1.1.1.1.N5": task.person({ title: "Confirm that no competitor exists", reads: [ResearchSynthesis], act: modify(ResearchSynthesis, ["status"], OURS), asks: prompts.confirmNoneFound, confirm: { status: "approved" }, only: (r, f) => r.id === NONE_FOUND && competitorsOf(f).length === 0 }),
      },
    }),
    "1.1.1.2": activity({
      title: "Analyze and evaluate competition",
      entry: both(has(INDUSTRIES), met("1.1.1.1")),
      exit: allOf(
        // Least 0: its entry is 1.1.1.1 met, which is either competitors read or none found approved (E1).
        every(COMPETITORS, "says what it does and does not do", (r) => isAlternative(r) || (list(r.value.does) && list(r.value.does_not)) ? null : "does or does_not is empty", 0),
        cells("rivalry"),
      ),
      tasks: {
        "1.1.1.2.N1": task.worker.generate({ title: "Fill does and does_not", reads: [COMPETITORS, "product"], writes: COMPETITORS, schema: "competitor.schema.json", owns: ["does", "does_not", "notes"], prompt: prompts.fillDoes }),
        "1.1.1.2.N2": task.code.compute({ title: "Compute rivalry from the competitors chasing the same customer", reads: [COMPETITORS, INDUSTRIES], writes: INDUSTRIES, compute: (f) => computeRivalry(f.records, f.today) }),
      },
    }),
    "1.1.1.3": activity({
      title: "Identify potential product or service alternatives",
      entry: has("validation/interviews"),
      exit: every(COMPETITORS, "is an alternative whose basis is interview only where an interview names it", (r) => !isAlternative(r) || text(r.value.basis) ? null : "no basis"),
      tasks: {
        "1.1.1.3.N1": task.worker.generate({ title: "Draft alternatives", reads: ["validation/interviews", ICPS], writes: COMPETITORS, schema: "competitor.schema.json", prompt: prompts.identifyAlternatives }),
        "1.1.1.3.N2": task.code.compute({ title: "Mark the alternatives no interview names as guesses", reads: [COMPETITORS, "validation/interviews"], writes: COMPETITORS, compute: (f) => computeGuesses(f.records) }),
      },
    }),
    "1.1.1.4": activity({
      title: "Identify economic trends",
      entry: has(PROBLEMS, ICPS, INDUSTRIES),
      exit: cells("buyer_power", "capital_intensity", "time_to_revenue_days"),
      tasks: {
        "1.1.1.4.N1": task.worker.generate({ title: "Draft the economic cells", reads: [ICPS, INDUSTRIES], writes: INDUSTRIES, schema: "industry-anatomy.schema.json", owns: ["cells.buyer_power", "cells.capital_intensity", "cells.time_to_revenue_days"], prompt: prompts.economicTrends, search: (f) => aim(f, "market size, spending and prices", toOneCell) }),
        "1.1.1.4.N2": task.code.sources({ title: "Read and hash the pages the economic cells cite", of: [INDUSTRIES] }),
      },
    }),
    "1.1.1.5": activity({
      title: "Identify political and regulatory factors",
      entry: has(ICPS, INDUSTRIES),
      exit: allOf(
        every(INDUSTRIES, "has a regulation cell of none, light, licensed or heavy", (r) => ["none", "light", "licensed", "heavy"].includes(String((r.value.cells as Record<string, { value?: unknown }> | undefined)?.regulation?.value)) ? null : "regulation is not none, light, licensed or heavy"),
        cells("regulation"),
        judged("1.1.1.5.N3", "yes", "no"),
        requested("1.1.1.5.N3", "1.1.1.5", "obligation", "an obligation"),
      ),
      tasks: {
        "1.1.1.5.N1": task.worker.generate({ title: "Draft the regulation cell", reads: [ICPS, INDUSTRIES], writes: INDUSTRIES, schema: "industry-anatomy.schema.json", owns: ["cells.regulation"], prompt: prompts.regulation, search: (f) => aim(f, "laws, licences and standards for selling software", toOneCell) }),
        "1.1.1.5.N4": task.code.sources({ title: "Read and hash the pages the regulation cell cites", of: [INDUSTRIES] }),
        "1.1.1.5.N2": task.worker.generate({ title: "Raise each obligation as a request to risk and compliance", reads: [IndustryAnatomy], act: create(Request), fills: REQUEST_FIELDS, prompt: prompts.raiseObligations }),
        "1.1.1.5.N3": task.worker.judge({ title: "Does the regulation cell name an unmet obligation?", judges: INDUSTRIES, question: prompts.namesObligation, answers: ["yes", "no"] }),
      },
    }),
    "1.1.1.6": activity({
      title: "Identify environmental factors",
      entry: unwritten,
      exit: unchecked,
      tasks: { "1.1.1.6.N1": task.hole("Draft the environmental factors", "no record type holds environmental factors; B7 names one") },
    }),
    "1.1.1.7": activity({
      title: "Identify social and cultural changes",
      entry: unwritten,
      exit: unchecked,
      when: [
        asWhen(identifySocialAndCulturalChangesRule),
        asWhen(identifySocialAndCulturalChangesCheckCitationsRule),
      ],
      tasks: { "1.1.1.7.N1": task.hole("Draft the social and cultural changes", "no record type holds social and cultural changes; B7 names one") },
    }),
    "1.1.1.8": activity({
      title: "Assess new technologies",
      entry: both(has(INDUSTRIES), met("1.1.1.1")),
      exit: cells("clockspeed", "threat_of_substitutes"),
      tasks: {
        "1.1.1.8.N1": task.worker.generate({ title: "Draft the technology cells", reads: [COMPETITORS, INDUSTRIES], writes: INDUSTRIES, schema: "industry-anatomy.schema.json", owns: ["cells.clockspeed", "cells.threat_of_substitutes"], prompt: prompts.technologies, search: (f) => aim(f, "new technologies and substitutes", toOneCell) }),
        "1.1.1.8.N2": task.code.sources({ title: "Read and hash the pages the technology cells cite", of: [INDUSTRIES] }),
      },
    }),
    "1.1.1.9": activity({
      title: "Analyze demographics",
      entry: unwritten,
      exit: unchecked,
      tasks: { "1.1.1.9.N1": task.hole("Count the customer profile and its change", "no record type holds a count of the customer; B7 names one") },
    }),
    "1.1.1.10": activity({
      title: "Evaluate intellectual property",
      entry: both(has(INDUSTRIES), met("1.1.1.1")),
      exit: allOf(
        cells("threat_of_entrants"),
        judged("1.1.1.10.N3", "yes", "no"),
        requested("1.1.1.10.N3", "1.1.1.10", "risk", "a possible infringement"),
      ),
      tasks: {
        "1.1.1.10.N1": task.worker.generate({ title: "Draft the entrants cell", reads: [COMPETITORS, INDUSTRIES], writes: INDUSTRIES, schema: "industry-anatomy.schema.json", owns: ["cells.threat_of_entrants"], prompt: prompts.intellectualProperty, search: (f) => aim(f, "patents and trademarks on software", toOneCell) }),
        "1.1.1.10.N4": task.code.sources({ title: "Read and hash the pages the entrants cell cites", of: [INDUSTRIES] }),
        "1.1.1.10.N2": task.worker.generate({ title: "Hand anything that reads as infringement to risk and compliance", reads: [IndustryAnatomy], act: create(Request), fills: REQUEST_FIELDS, prompt: prompts.raiseInfringements }),
        "1.1.1.10.N3": task.worker.judge({ title: "Does the entrants cell name a possible infringement?", judges: INDUSTRIES, question: prompts.namesInfringement, answers: ["yes", "no"] }),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "schedule", every: "monthly" }, { kind: "request" }],
  writes: [Constraints, ExitCriteria, Goal, Icp, PreRegistration, ValidationProblem, IndustryAnatomy, Competitor],
});
