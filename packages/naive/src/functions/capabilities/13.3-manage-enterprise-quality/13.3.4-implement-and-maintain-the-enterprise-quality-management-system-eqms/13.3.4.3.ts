// 13.3.4.3 "Identify core EQMS processes, controls, and metrics", as ./writes.ts says.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { inUse, listOf, show } from "./parts.ts";

export const prompts = {
  whatEachMustMeet: {
    id: "whatEachMustMeet",
    text: "List each thing this process takes in and each thing it hands on. For each, say whether it is an input or an output, who the other party is, and what it must meet, in terms that somebody could check by looking. Take the other party from the suppliers, the customers and the other processes you are given. Leave the party out when the records do not name one. Add no input or output that is not listed.",
  },
  measureOfProcess: {
    id: "measureOfProcess",
    text: "Define one measure that shows whether this process does what it is for. Write its name in a few words, the question a reading of it answers, the one thing about what comes out that is counted, and how it is worked out: the runs that came out as they should, over all runs. Use the purpose, what comes out and what ends a run. Set no target and no warning, because a person says those.",
  },
} as const;

const RIGHT = "came-out-right-", FAIL = "how-work-can-fail", CAUGHT = "how-failures-are-caught";
const strings = (r: Rec, field: string) => listOf<string>(r, field);
/** The other processes in use. */
const others = (p: Rec, f: Facts): readonly Rec[] => inUse(f).filter((r) => r.id !== p.id);
/** The processes in use whose outputs no other process takes in, so a mistake in one reaches a customer. */
const reachCustomers = (f: Facts): readonly Rec[] => inUse(f).filter((p) => !others(p, f).some((o) => strings(o, "inputs").some((i) => strings(p, "outputs").includes(i))));
/** Each input that another process names, word for word, among its outputs. */
const linksOf = (p: Rec, f: Facts) => strings(p, "inputs").flatMap((passes) => others(p, f).filter((o) => strings(o, "outputs").includes(passes)).map((o) => ({ process: o.id, side: "from", passes })));
/** What went wrong before, in this process or in work nobody tied to one. */
const wentWrong = (p: Rec, f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => (r.value["process"] ?? p.id) === p.id);
const eachAsk = (f: Facts) => reachCustomers(f).map((p) => ({ of: p.id, basis: [...basisOf(Process, [p]), ...basisOf(Postmortem, wentWrong(p, f))] }));

export const identifyWhatQualityRestsOn = activity({
  title: "Identify core EQMS processes, controls, and metrics",
  entry: {
    says: `${placeOf(Process)} holds a process that is active, and each one says what comes out of it`, reads: [placeOf(Process)],
    holds: (f) => inUse(f).length > 0 && inUse(f).every((r) => strings(r, "outputs").length > 0),
  },
  exit: leftBehind("every process that quality depends on says why, what it takes in and hands on and who does each step", [
    { record: Process, which: (r, f) => reachCustomers(f).includes(r), fields: ["critical_to_quality", "requirements", "links", "owner", "steps"], unless: "no process hands anything to a customer" },
    { record: Metric, which: (r) => r.id.startsWith(RIGHT), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "target", "bands", "owner"], unless: "each process holds figures about its own runs" },
    { record: Request, which: requestsFor(Risk, FAIL), fields: RAISED, unless: "every way to fail is on record" },
    { record: Request, which: requestsFor(Control, CAUGHT), fields: RAISED, unless: "nothing that stops a failure is missing from the records" },
  ], [Postmortem]),
  tasks: {
    "13.3.4.3.N1": task.worker.generate({
      title: "Write what each input and output must meet", act: modify(Process, ["requirements"]), reads: [Process], prompt: prompts.whatEachMustMeet, fills: ["requirements"],
      each: (f) => reachCustomers(f).map((p) => ({
        about: p.id, inputs: { process: show([p], "name", "inputs", "outputs", "suppliers", "customers"), others: show(others(p, f), "name", "owner", "inputs", "outputs") }, fixed: { id: p.id },
      })),
    }),
    "13.3.4.3.N2": task.code.compute({
      title: "Link each process to the ones it takes from", act: modify(Process, ["links"]), reads: [Process],
      compute: (f) => reachCustomers(f).map((p) => ({ id: p.id, value: { ...p.value, links: linksOf(p, f) } })),
    }),
    "13.3.4.3.N3": task.person({
      title: "Say why quality rests on the process, and who does it", act: modify(Process, ["critical_to_quality", "owner", "steps"]), reads: [Process],
      only: (r, f) => reachCustomers(f).some((p) => p.id === r.id),
      asks: { id: "critical", text: "What would a customer notice if this went wrong? Who is the one person who answers for this process, and who does each step?" },
      fill: ["critical_to_quality", "owner", "steps"], confirm: {},
    }),
    "13.3.4.3.N4": leaving(task.worker.generate({
      title: "Define one measure of each process", act: create(Metric, "id", { ids: [RIGHT] }), reads: [Process], prompt: prompts.measureOfProcess, fills: ["name", "information_need", "attribute", "measurement_function"],
      each: (f) => reachCustomers(f).filter((p) => p.value["measures"] === undefined).map((p) => {
        const id = `${RIGHT}${p.id}`;
        return { about: id, inputs: { process: show([p], "name", "purpose", "outputs", "ends_when") }, fixed: { id, kind: "derived", entity: p.id, unit: "percent", owner: p.value["owner"] } };
      }),
    }), ["target", "bands"]),
    "13.3.4.3.N5": task.person({
      title: "Say what figure is good enough", act: create(Metric, "id", { ids: [RIGHT] }), reads: [Process], only: (r) => r.id.startsWith(RIGHT),
      asks: { id: "enough", text: "What figure would you be content with? At what figure should you be warned, and at what figure must something be done?" },
      fill: ["target", "bands"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for each way a process can fail", from: "13.3.4.3", wants: Risk, subject: FAIL, reads: [Process], mayRead: [Postmortem],
      question: { id: "failures", text: "How could this process go wrong? What would cause it, how often might it happen in a year, and what would it cost you? Say no when every way it can fail is on record." }, due: eachAsk,
    }).map((t, n) => [`13.3.4.3.N${6 + n}`, t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for what stops or catches each failure", from: "13.3.4.3", wants: Control, subject: CAUGHT, reads: [Process], mayRead: [Postmortem],
      question: { id: "controls", text: "What do you do today to stop or catch each of these failures? Who does it, how often, and what shows that it was done? Say no when nothing is done, or when it is on record already." }, due: eachAsk,
    }).map((t, n) => [`13.3.4.3.N${8 + n}`, t])),
  },
});
