// capabilities 13.1.5 "Improve processes". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.1.5.1, 13.1.5.2 and 13.1.5.3 do what ./writes.ts says of them. 13.1.5.4 is not written yet.
//
// The records of one improvement are named after the day it was chosen, so each step finds what the one before it left:
//   which-improvement-is-next-<day>, the choice; improvement-<day>, the improvement, and its project when it has one;
//   how-which-improvement-is-next-<day>, the way of working on it.

import { e13_1_5 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";

const LEAVE_OUT = "An entry with leave_out is shown only so that you know it is there: use nothing of it, for the reason it gives. What an entry says under say_with_it has to be said beside whatever you take from it.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  improvementsToWeigh: {
    id: "improvementsToWeigh",
    text: `List the improvements these records point to, as options for a person to choose from. Each option names the process, what would be done differently, what shows the problem, what it could bring and the goal it would help, as far as the records say so. Take the figure from the measures: give it beside its target, say so when no target is set, and say that no figure stands behind the improvement when there is none. Put what helps a goal first. Add no improvement that no record points to, and do not say which is best. ${LEAVE_OUT}`,
  },
  improvementChosen: {
    id: "improvementChosen",
    text: `A person has chosen which improvement comes next. Write down that one and no other. Give its title in a few words, the id of the process it improves, what is not good enough today with the figure and the target where there are any, which of the records shown point to that problem, each by what its record field says, and what it is expected to bring, said as a guess. When nothing says what it brings, say that nobody has put a figure on it. ${LEAVE_OUT}`,
  },
  improvementProject: {
    id: "improvementProject",
    text: `Write the improvement a person has chosen as a project: a name of a few words that says what will be done and in which process, and one sentence on what the business gets from it. That sentence rests on what the process is for and, when a measure in use shows it, on what the measure would then show. Promise no figure. ${LEAVE_OUT}`,
  },
  waysToImprove: {
    id: "waysToImprove",
    text: "A person has chosen an improvement. Write the question of how to go about it: name the improvement and the process, and say how big the problem is and what is not known about it yet, as far as the records say. Then give two to four ways to go about it. One is always simply to fix it now, with the id fix-it-now. For each way give an id of a few small letters joined by hyphens, a short label, and under why the time, the figures and the skill it asks for, whether the business has them, and when it fits. Under skills is who can do what: from level 2 on somebody can do the work alone, and with nobody listed the time to learn it has to be added. When no skill is given, say that nobody is recorded as able. Under written_down are the ways used here before: offer one that fits with the same id and say that it is written down, or that it was given up when given_up says so. Say of any other way that it is not written down yet. Set proposed_by to {\"kind\": \"agent\"}. Do not say which way is best.",
  },
  skillToWork: {
    id: "skillToWork",
    text: "Nobody on record can yet work alone in the way chosen for this improvement. Say what somebody must be able to do to work this way, which role needs it, going by who does the steps, and who has begun to learn it. When no skill is given, say that nobody is recorded as able to do it.",
  },
  projectFilledIn: {
    id: "projectFilledIn",
    text: "Fill in this project so that a person can say yes or no to it. Under problem say what goes wrong, in which process and at which step, with the figure and its day. When a figure has a caution, keep to it. When there is no figure, say that nobody has counted it. Under purpose say what the business gets from the project, from its purpose as it stands and from what is expected of it. Under method say in one line which way of working was chosen, in words and not as an id. Use only what the records say.",
  },
  oneDoer: {
    id: "oneDoer",
    text: "One and the same person or role does every step of the process this project improves, so the work stops when they are busy or away. Say what could stop the improvement or make things worse while it is under way, what would cause it, and what it must not disturb. Name the day the project ends when it has one.",
  },
} as const;

const PROCESSES = placeOf(Process), DECISIONS = placeOf(DecisionRecord), PROJECTS = placeOf(Project);
const NEXT = "which-improvement-is-next", IMPROVEMENT = "improvement", WAY = "way-of-working", LEAVE = "Leave things as they are", FIX_NOW = "fix-it-now";
/** The level from which somebody can do the work without help. */
const ALONE = 2;

type Step = { readonly do?: string; readonly by?: string };
type Candidate = { readonly id?: string; readonly label?: string };
const listed = <T>(r: Rec, field: string): readonly T[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly T[] : []);
const show = (r: Rec, ...fields: readonly string[]) => Object.fromEntries(fields.flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]])));
const active = (f: Facts): readonly Rec[] => all(f, Process).filter((p) => p.value["status"] === "active");

/** The last of the decided decisions whose id is this name and a day. */
const lastDecided = (f: Facts, name: string): Rec | undefined => all(f, DecisionRecord).filter((d) => d.id.startsWith(`${name}-`) && d.value["status"] === "decided").toSorted((a, b) => a.id.localeCompare(b.id)).at(-1);
/** The last improvement chosen. Leaving things as they are is no improvement. */
const chosenNext = (f: Facts): Rec | undefined => { const choice = lastDecided(f, NEXT); return choice?.value["answer"] === LEAVE ? undefined : choice; };
/** The day in the id of a choice, which names everything that follows from it. */
const dayOf = (choice: string): string => choice.slice(NEXT.length + 1);
/** The process the improvement chosen by a decision is to: the one its record names, or the only one in use. */
const improved = (f: Facts, choice: string): Rec | undefined => {
  const named = all(f, ProcessImprovement).find((i) => i.value["decision"] === choice)?.value["process"], use = active(f);
  return use.find((p) => p.id === named) ?? (use.length === 1 ? use[0] : undefined);
};

/** The latest reading of each measure. */
const latest = (f: Facts): readonly Rec[] => all(f, MetricReading).filter((r, _n, rs) => !rs.some((o) => o.value["metric"] === r.value["metric"] && String(o.value["as_of"]) > String(r.value["as_of"])));
const once = (r: Rec): boolean => r.value["count"] === 1;
/** Everything that can point to an improvement, each with its own name, and with what stands against using it. */
const evidence = (f: Facts) => {
  const readings = latest(f), metrics = all(f, Metric);
  const figure = (r: Rec | undefined) => (r ? { record: `${MetricReading.id}/${r.id}`, ...show(r, "as_of", "value", "unit", "count"), ...(once(r) ? { say_with_it: "it was seen once, which is no pattern yet" } : {}) } : {});
  return {
    measures: [
      ...metrics.flatMap((m) => {
        const r = readings.find((x) => x.value["metric"] === m.id), gone = m.value["status"] === "retired";
        return gone && !r ? [] : [{ ...show(m, "name", "information_need", "unit", "target"), ...figure(r), ...(gone ? { leave_out: "nobody follows this measure any more" } : {}) }];
      }),
      ...readings.filter((r) => !metrics.some((m) => m.id === r.value["metric"])).map((r) => ({ name: r.value["metric"], ...figure(r) })),
    ],
    went_wrong: all(f, Postmortem).map((p) => ({ record: `${Postmortem.id}/${p.id}`, ...show(p, "title", "process", "contributing_causes"), ...(p.value["status"] === "draft" ? { say_with_it: "no person has confirmed these causes yet" } : {}) })),
    others: all(f, BenchmarkComparison).map((b) => ({ record: `${BenchmarkComparison.id}/${b.id}`, ...show(b, "metric", "our_value", "median", "note"), ...(b.value["comparable"] === false ? { leave_out: "the two figures do not measure the same thing" } : {}) })),
    goals: all(f, Goal).map((g) => ({ ...show(g, "statement"), ...(g.value["status"] === "active" ? {} : { leave_out: "the business is not working toward this goal" }) })),
  };
};
/** The names of the records that may be given as what showed a problem. */
const pointers = (f: Facts): readonly string[] => { const e = evidence(f); return [...e.measures, ...e.went_wrong, ...e.others].flatMap((x) => ("record" in x && !("leave_out" in x) ? [String(x.record)] : [])); };
const EVIDENCE = [MetricReading, Metric, Postmortem, BenchmarkComparison, Goal] as const;

const inUse: Guard = { says: `${PROCESSES} holds a process that is active`, reads: [PROCESSES], holds: (f) => active(f).length > 0 };
/** The improvement to find a way for: the last one chosen, with its process once the steps of it are written down. */
const toWorkOn = (f: Facts): { readonly choice: Rec; readonly process: Rec } | null => {
  const choice = chosenNext(f), p = choice && improved(f, choice.id);
  return choice && p && listed(p, "steps").length ? { choice, process: p } : null;
};
const wasChosen: Guard = { says: `${DECISIONS} holds a decision on which improvement is next`, reads: [DECISIONS], holds: (f) => chosenNext(f) !== undefined };
const stepsKnown: Guard = { says: `it is known which process in ${PROCESSES} the improvement is to, and its steps are written down`, reads: [PROCESSES, DECISIONS, placeOf(ProcessImprovement)], holds: (f) => toWorkOn(f) !== null };
const howOf = (choice: string): string => `how-${choice}`;
/** The decision on the way to work on the improvement in hand, once a person took it, and the way they chose. */
const wayChosen = (f: Facts): { readonly how: Rec; readonly way: Candidate } | null => {
  const at = toWorkOn(f), how = at ? all(f, DecisionRecord).find((d) => d.id === howOf(at.choice.id) && d.value["status"] === "decided") : undefined;
  const way = how && listed<Candidate>(how, "candidates").find((c) => c.id === how.value["answer"]);
  return how && way ? { how, way } : null;
};
const skills = (f: Facts): readonly Rec[] => all(f, Skill).filter((s) => s.value["status"] !== "retired");
const ableAlone = (f: Facts): boolean => skills(f).some((s) => listed<{ readonly level?: number }>(s, "held_by").some((h) => (h.level ?? 1) >= ALONE));

/** The projects 13.1.5.1 proposed that nobody has started yet. */
const proposed = (f: Facts): readonly Rec[] => all(f, Project).filter((p) => p.id.startsWith(`${IMPROVEMENT}-`) && p.value["status"] === "proposed");
const decidedFor = (f: Facts, project: Rec): Rec | undefined => all(f, DecisionRecord).find((d) => d.id === howOf(`${NEXT}-${project.id.slice(IMPROVEMENT.length + 1)}`) && d.value["status"] === "decided");
/** The last project proposed whose way of working is chosen and whose process says who does what. */
const inHand = (f: Facts): { readonly project: Rec; readonly how: Rec; readonly process: Rec } | null => proposed(f).toSorted((a, b) => b.id.localeCompare(a.id)).flatMap((project) => {
  const how = decidedFor(f, project), p = improved(f, `${NEXT}-${project.id.slice(IMPROVEMENT.length + 1)}`);
  return how && p && listed<Step>(p, "steps").some((s) => s.by) ? [{ project, how, process: p }] : [];
})[0] ?? null;
const isProposed: Guard = { says: `${PROJECTS} holds a proposed project for an improvement`, reads: [PROJECTS], holds: (f) => proposed(f).length > 0 };
const wayKnown: Guard = { says: `${DECISIONS} holds the decision on how that improvement is worked on`, reads: [PROJECTS, DECISIONS], holds: (f) => proposed(f).some((p) => decidedFor(f, p)) };
const doersKnown: Guard = { says: `it is known which process in ${PROCESSES} the improvement is to, and its steps say who does them`, reads: [PROJECTS, DECISIONS, PROCESSES, placeOf(ProcessImprovement)], holds: (f) => inHand(f) !== null };
/** The readings that show the problem: those of the measures the decision names, or all of them when it names none that was read. */
const figuresFor = (f: Facts, how: Rec): readonly Rec[] => {
  const named = listed<{ readonly measure?: string }>(how, "outcomes").map((o) => o.measure), rs = latest(f), own = rs.filter((r) => named.includes(String(r.value["metric"])));
  return own.length ? own : rs;
};
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Who does a step or receives the result, but for the person who runs the project. */
const touched = (project: Rec, p: Rec): readonly string[] => [...new Set([...listed<Step>(p, "steps").flatMap((s) => s.by ?? []), ...listed<string>(p, "customers")])].filter((who) => who !== project.value["manager"] && slug(who) !== "");
/** Whether every step is done by one and the same person or role. */
const oneDoer = (p: Rec): boolean => { const by = listed<Step>(p, "steps").map((s) => s.by); return by.every((b) => b !== undefined) && new Set(by).size === 1; };
/** What a person says about the project, after the worker has said what it is about. */
const SAID = ["benefits", "deliverables", "milestones", "scope", "roles"] as const, WRITTEN = ["problem", "purpose", "method"] as const;

export const program = process(e13_1_5, {
  title: "Improve processes",
  activities: {
    "13.1.5.1": activity({
      title: "Identify and select improvement opportunities",
      entry: inUse,
      exit: leftBehind("a person decided which improvement is next, and that one is on record, with a project when it is too big for daily work", [
        { record: DecisionRecord, which: (r) => r.id.startsWith(`${NEXT}-`), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
        { record: Project, which: (r) => r.id.startsWith(`${IMPROVEMENT}-`), fields: ["id", "name", "purpose", "kind", "status", "sponsor", "manager", "ends", "deliverables"], unless: "it is small enough for daily work" },
        { record: ProcessImprovement, which: (r) => r.id.startsWith(`${IMPROVEMENT}-`), fields: ["id", "title", "process", "problem", "found_on", "seen_in", "brings", "takes", "rank", "decision", "status"], unless: "things are left as they are" },
      ], EVIDENCE),
      tasks: {
        "13.1.5.1.N1": leaving(task.worker.generate({
          title: "List the improvements the records point to", act: create(DecisionRecord, "id", { ids: [NEXT] }), reads: [Process], mayRead: EVIDENCE,
          prompt: prompts.improvementsToWeigh, fills: ["options"],
          each: (f) => { const id = `${NEXT}-${f.today}`; return [{ about: id, inputs: { processes: active(f).map((p) => show(p, "id", "name", "purpose")), ...evidence(f) }, fixed: { id, question: "Which improvement do we make next?", status: "open" } }]; },
          // Leaving things as they are is always the last option, whatever the worker wrote.
          finish: (d) => ({ ...d, value: { ...d.value, options: [...listed<string>(d, "options").filter((o) => o !== LEAVE), LEAVE] } }),
        }), ["answer", "reasons", "decided_by"]),
        "13.1.5.1.N2": task.person({
          title: "Choose the next improvement", act: create(DecisionRecord, "id", { ids: [NEXT] }), reads: [Process], mayRead: EVIDENCE,
          only: stillToSay([NEXT], ["answer", "reasons", "decided_by"]), asks: { id: "next", text: "Which of these do you want to do next, and which do you put off or drop? What makes it worth the time it takes, why do the others wait, and who decided it?" },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.1.5.1.N3": leaving(task.worker.generate({
          title: "Write down the improvement chosen", act: create(ProcessImprovement, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Process, DecisionRecord], mayRead: EVIDENCE,
          prompt: prompts.improvementChosen, fills: ["title", "process", "problem", "seen_in", "brings"],
          each: (f) => {
            const choice = chosenNext(f);
            if (!choice) return [];
            const day = dayOf(choice.id), id = `${IMPROVEMENT}-${day}`;
            return [{ about: id, inputs: { chosen: show(choice, "options", "answer", "reasons"), processes: active(f).map((p) => ({ id: p.id, ...show(p, "name", "purpose") })), ...evidence(f) }, fixed: { id, found_on: day, decision: choice.id, status: "proposed" } }];
          },
          refuse: (d, f) => {
            const stray = listed<string>(d, "seen_in").filter((x) => !pointers(f).includes(x));
            return !active(f).some((p) => p.id === d.value["process"]) ? `${String(d.value["process"])} is not the id of a process in use` : stray.length ? `${stray.join(", ")} is not one of the records that may be named under seen_in` : null;
          },
        }), ["takes", "rank"]),
        "13.1.5.1.N4": task.person({
          title: "Say what the improvement takes", act: create(ProcessImprovement, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Process, DecisionRecord], mayRead: EVIDENCE,
          only: stillToSay([`${IMPROVEMENT}-`], ["takes", "rank"]), asks: { id: "effort", text: "What would this improvement take, in time, money and people? And where does it stand among the improvements that wait, 1 being the first? Say no when you chose to leave things as they are." }, fill: ["takes", "rank"], confirm: {},
        }),
        "13.1.5.1.N5": leaving(task.worker.generate({
          title: "Propose a project for the improvement chosen", act: create(Project, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Process, DecisionRecord], mayRead: [ProcessImprovement, ...EVIDENCE],
          prompt: prompts.improvementProject, fills: ["name", "purpose"],
          each: (f) => {
            const choice = chosenNext(f), p = choice && improved(f, choice.id);
            if (!choice || !p) return [];
            const id = `${IMPROVEMENT}-${dayOf(choice.id)}`;
            return [{ about: id, inputs: { chosen: show(choice, "options", "answer"), process: show(p, "name", "purpose"), measures: evidence(f).measures }, fixed: { id, kind: "process", status: "proposed", sponsor: p.value["owner"] } }];
          },
        }), ["manager", "ends", "deliverables"]),
        "13.1.5.1.N6": task.person({
          title: "Say who does the project and by when", act: create(Project, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Process, DecisionRecord], mayRead: [ProcessImprovement, ...EVIDENCE],
          only: stillToSay([`${IMPROVEMENT}-`], ["manager", "ends", "deliverables"]), asks: { id: "project", text: "Is this improvement too big for daily work? If so, who will do it, by when should it be done, and what will be different once it is? Say no when it is small enough to do in daily work." }, fill: ["manager", "ends", "deliverables"], confirm: {},
        }),
      },
    }),
    "13.1.5.2": activity({
      title: "Select process improvement methodology",
      entry: both(wasChosen, stepsKnown),
      exit: leftBehind("a person decided how the improvement is worked on and how anyone will see that it helped, and that way is written down", [
        { record: DecisionRecord, which: (r) => r.id.startsWith(howOf(`${NEXT}-`)), fields: ["id", "question", "candidates", "answer", "reasons", "outcomes", "decided_by", "decided_at", "status"] },
        { record: KnowledgeArticle, which: (r) => r.id.startsWith(`${WAY}-`), fields: ["id", "title", "issue", "environment", "resolution", "status"], unless: "the way chosen is not written down" },
        { record: Request, which: requestsFor(Skill, "working-on-an-improvement"), fields: RAISED, unless: "somebody can work this way alone already" },
      ], [ProcessImprovement, Skill]),
      tasks: {
        "13.1.5.2.N1": leaving(task.worker.generate({
          title: "List the ways to work on the improvement", act: create(DecisionRecord, "id", { ids: [howOf(NEXT)] }), reads: [DecisionRecord, Process], mayRead: [ProcessImprovement, Skill, KnowledgeArticle],
          prompt: prompts.waysToImprove, fills: ["question", "candidates"],
          each: (f) => {
            const at = toWorkOn(f);
            if (!at) return [];
            const id = howOf(at.choice.id), written = all(f, KnowledgeArticle).filter((a) => a.id.startsWith(`${WAY}-`));
            return [{
              about: id, fixed: { id, status: "open" },
              inputs: {
                chosen: show(at.choice, "options", "answer"), process: show(at.process, "name", "steps", "measures"), skills: skills(f).map((s) => show(s, "name", "held_by", "needed_by")),
                written_down: written.map((a) => ({ id: a.id.slice(WAY.length + 1), ...show(a, "title", "environment"), ...(a.value["status"] === "retired" ? { given_up: "it was tried here and given up" } : {}) })),
              },
            }];
          },
          refuse: (d) => {
            const ids = listed<Candidate>(d, "candidates").map((c) => c.id);
            return !ids.includes(FIX_NOW) ? `no way has the id ${FIX_NOW}` : new Set(ids).size < ids.length ? "two ways have the same id" : null;
          },
        }), ["answer", "reasons", "outcomes", "decided_by"]),
        "13.1.5.2.N2": task.person({
          title: "Choose the way to work on the improvement", act: create(DecisionRecord, "id", { ids: [howOf(NEXT)] }), reads: [DecisionRecord, Process], mayRead: [ProcessImprovement, Skill, KnowledgeArticle],
          only: stillToSay([howOf(NEXT)], ["answer", "reasons", "outcomes", "decided_by"]), asks: { id: "way", text: "Which way do you want to use? Answer with its id. Do you already know what causes the problem, and why does this way suit it better than the others? What should be better afterwards, by how much, and by when will you look? And who decided it?" },
          fill: ["answer", "reasons", "outcomes", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
          refuses: (r) => { const ids = listed<Candidate>(r, "candidates").map((c) => c.id); return ids.includes(String(r.value["answer"])) ? null : `answer with the id of one of the ways: ${ids.join(", ")}`; },
        }),
        "13.1.5.2.N3": leaving(task.code.compute({
          title: "Start the article on the way chosen", act: create(KnowledgeArticle, "id", { ids: [`${WAY}-`] }), reads: [DecisionRecord, Process], mayRead: [ProcessImprovement],
          compute: (f) => {
            const at = wayChosen(f);
            if (!at) return [];
            const id = `${WAY}-${at.way.id}`;
            return [{ id, value: { id, title: `A way of working: ${at.way.label}`, issue: "Something in how we work should be better, and we need a way to go about it.", status: "draft" } }];
          },
        }), ["environment", "resolution"]),
        "13.1.5.2.N4": task.person({
          title: "Say when this way fits and what its steps are", act: create(KnowledgeArticle, "id", { ids: [`${WAY}-`] }), reads: [DecisionRecord, Process], mayRead: [ProcessImprovement],
          only: stillToSay([`${WAY}-`], ["environment", "resolution"]), asks: { id: "article", text: "This way of working is not written down yet. For what kind of problem would you use it again, and what are its steps, in the order you would do them here?" }, fill: ["environment", "resolution"], confirm: {},
        }),
        "13.1.5.2.N5": request({
          title: "Ask for the skill this way needs", from: "13.1.5.2", wants: Skill, subject: "working-on-an-improvement", reads: [DecisionRecord, Process], mayRead: [ProcessImprovement, Skill], prompt: prompts.skillToWork,
          due: (f) => {
            const at = toWorkOn(f), chosen = wayChosen(f);
            return !at || !chosen || ableAlone(f) ? [] : [{
              inputs: { improvement: show(at.choice, "answer"), way: chosen.way, steps: at.process.value["steps"], skills: skills(f).map((s) => show(s, "name", "held_by")) },
              basis: [...basisOf(DecisionRecord, [at.choice]), ...basisOf(Process, [at.process]), ...basisOf(Skill, skills(f))],
            }];
          },
        }),
      },
    }),
    "13.1.5.3": activity({
      title: "Manage improvement projects",
      entry: both(isProposed, wayKnown, doersKnown),
      exit: leftBehind("the project says what is wrong, what will be better, what is in it and who answers for what, and the people it touches are listed", [
        { record: Project, which: (r, f) => r.id === (inHand(f)?.project.id ?? r.id) && r.id.startsWith(`${IMPROVEMENT}-`), fields: [...WRITTEN, ...SAID] },
        { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(`${IMPROVEMENT}-`), fields: ["id", "name", "project", "interest", "influence", "status"], unless: "it touches nobody but the person who runs it" },
        { record: Request, which: requestsFor(Risk, "improvement-rests-on-one-person"), fields: RAISED, unless: "more than one person does the steps" },
      ], [MetricReading, ProcessImprovement]),
      tasks: {
        "13.1.5.3.N1": task.worker.generate({
          title: "Say what is wrong and what the project brings", act: modify(Project, WRITTEN, { ids: [`${IMPROVEMENT}-`] }), reads: [Project, DecisionRecord, Process], mayRead: [ProcessImprovement, MetricReading],
          prompt: prompts.projectFilledIn, fills: WRITTEN,
          each: (f) => {
            const at = inHand(f);
            if (!at || WRITTEN.every((k) => at.project.value[k] !== undefined)) return [];
            const way = listed<Candidate>(at.how, "candidates").find((c) => c.id === at.how.value["answer"])?.label;
            return [{
              about: at.project.id, fixed: { id: at.project.id },
              inputs: {
                project: show(at.project, "name", "purpose", "deliverables", "ends"), chosen: { ...show(at.how, "question", "answer", "outcomes"), ...(way ? { way } : {}) }, process: show(at.process, "name", "steps"),
                figures: figuresFor(f, at.how).map((r) => ({ ...show(r, "metric", "as_of", "value", "unit", "count"), ...(once(r) ? { caution: "it was seen once, so give no share and no trend" } : {}) })),
              },
            }];
          },
        }),
        "13.1.5.3.N2": task.person({
          title: "Say what should move, by when, and what is in it", act: modify(Project, SAID, { ids: [`${IMPROVEMENT}-`] }), reads: [Project, DecisionRecord, Process], mayRead: [ProcessImprovement, MetricReading],
          asks: { id: "charter", text: "Which figure should move, to what, and by which date? Is this everything that will be in place when it is finished, or is something missing? Which two or three dates will tell you it is on course? Which part of the process does it cover, where does that start and stop, and what do you leave alone? And who works on it beside the person who runs it, and what does each answer for?" },
          only: (r, f) => r.id === inHand(f)?.project.id, fill: SAID, confirm: {},
          shows: (r, f) => { const at = inHand(f); return `${String(r.value["problem"] ?? r.value["name"])}${at && !figuresFor(f, at.how).length ? " Nobody has counted how often this happens, so make the first date a count of it." : ""}`; },
        }),
        "13.1.5.3.N3": leaving(task.code.compute({
          title: "List the people the project touches", act: create(ProjectStakeholderRegister, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Project, DecisionRecord, Process], mayRead: [ProcessImprovement],
          compute: (f) => { const at = inHand(f); return at ? touched(at.project, at.process).map((name) => { const id = `${at.project.id}-${slug(name)}`; return { id, value: { id, name, project: at.project.id, status: "proposed" } }; }) : []; },
        }), ["interest", "influence"]),
        "13.1.5.3.N4": task.person({
          title: "Say what it means for each of them", act: create(ProjectStakeholderRegister, "id", { ids: [`${IMPROVEMENT}-`] }), reads: [Project, DecisionRecord, Process], mayRead: [ProcessImprovement],
          only: stillToSay([`${IMPROVEMENT}-`], ["interest", "influence"]), asks: { id: "touched", text: "What does this change make easier or harder for them? If they are against it, can they stop it (high), slow it (medium) or neither (low)?" }, fill: ["interest", "influence"], confirm: {},
        }),
        "13.1.5.3.N5": request({
          title: "Ask for the risk that one person carries it all", from: "13.1.5.3", wants: Risk, subject: "improvement-rests-on-one-person", reads: [Project, DecisionRecord, Process], mayRead: [ProcessImprovement], prompt: prompts.oneDoer,
          due: (f) => { const at = inHand(f); return at && oneDoer(at.process) ? [{ of: at.project.id, inputs: { project: show(at.project, "name", "purpose", "ends"), steps: at.process.value["steps"] }, basis: [...basisOf(Project, [at.project]), ...basisOf(Process, [at.process])] }] : []; },
        }),
      },
    }),
    "13.1.5.4": activity({
      title: "Perform continuous improvement activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [
    { kind: "request" }, changed(MetricReading, ["value"]), changed(Metric, ["target"]), changed(Postmortem, ["contributing_causes"]), changed(BenchmarkComparison, ["our_value", "median", "comparable"]), changed(Goal, ["statement"]),
    changed(DecisionRecord, ["answer"]), changed(ProcessImprovement, ["process"]), changed(Project, ["ends", "manager"]), changed(Process, ["steps"]),
  ],
  writes: [Process, DecisionRecord, Handoff],
});
