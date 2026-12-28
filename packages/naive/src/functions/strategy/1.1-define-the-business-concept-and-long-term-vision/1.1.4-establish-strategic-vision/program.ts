// Strategy 1.1.4 "Establish strategic vision" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as Strategy
// 1.1.3 does, from the process's contract (docs/master/C2-1-strategy-apqc-1-0/processes-1-1.md, drafted, a person confirms).
//
// Two activities run. 1.1.4.2 cannot open yet, because no record type holds a stakeholder profile. The vision record is
// gated, so what an agent writes there is a draft the founder accepts. The exit check of 1.1.4.1 reads only the vision
// they accepted, and 1.1.4.3 passes on that one.
//
// 1.1.4.3 raises two requests, one for each owner the contract names (RO1): Marketing and Sales owns the marketing
// message, External Relationships the stakeholder update. Code raises them, because the words are the vision's own.

import { e1_1_4 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { E1_1_4_3 } from "../../handles.ts";
import { activity, both, has, met, process, task, unchecked, unwritten, type Check, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { create } from "../../../../engine/program/acts.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  vision: {
    id: "vision",
    text: "Read the problem, the constraints, the goals where there are any, and the vision as it stands if there is one. Answer with the vision record. Write in statement where the business means to be, in one sentence. Write in end_state what is true in the world once it is there: the problem solved for the people the problem record names, said so that a person could check it. Write in horizon the year it should be reached by, or open when no record gives a reason for a year. The end may cross no constraint. Claim nothing the records do not show. Where a vision stands and the records still support it, answer with it word for word. Keep every other field as it is.",
  },
} as const;

const text = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
const VISION = "strategy/vision", REQUESTS = "operations/requests";
/** The one vision the founder accepted, or undefined while none is. */
const accepted = (f: Facts): Rec | undefined => (f.records.get(VISION) ?? [])[0];

/** The vision states the end and when it is meant for. The schema lets the founder leave the year open, which passes graded lower. */
const visionStated: Check = {
  says: "the accepted vision states what the business means to become and the date it is meant for",
  reads: [VISION],
  check: (f) => {
    const v = accepted(f)?.value;
    if (!v) return { ok: false, why: "the founder has accepted no vision" };
    if (!text(v.end_state)) return { ok: false, why: "the vision does not state what it means to become" };
    if (typeof v.horizon !== "number" && !text(v.horizon)) return { ok: false, why: "the vision does not state the date it is meant for" };
    return { ok: true, why: "the vision states its end and its date", ...(v.horizon === "open" ? { lowers: "the vision's date is left open" } : {}) };
  },
};

/** Whom 1.1.4.3 asks: the record type wanted, whose owner answers, and what is asked of them. */
const ASKS = [
  { wants: MarketingMessage.id, ask: "Write the message that says where the business means to be." },
  { wants: StakeholderUpdate.id, ask: "Tell the investors and the board where the business means to be." },
] as const;
const raised = (f: Facts, wants: string): readonly Rec[] => (f.records.get(REQUESTS) ?? []).filter((r) => r.value.from === E1_1_4_3 && r.value.wants === wants);

/**
 * A request for each ask that no request carries for this vision yet. The request quotes the vision, so running again
 * raises nothing, and a vision the founder changed is asked for again under a new id, leaving the earlier request as it is.
 */
const askToTell = (f: Facts): readonly Rec[] => {
  const v = accepted(f)?.value;
  if (!v) return [];
  return ASKS.flatMap(({ wants, ask }) => {
    const about = `${ask} The vision: "${String(v.statement)}" The end: "${String(v.end_state)}" The date: ${String(v.horizon)}.`;
    const before = raised(f, wants);
    if (before.some((r) => r.value.about === about)) return [];
    const id = `vision-${wants}-${before.length + 1}`;
    return [{ id, value: { id, wants, about, from: E1_1_4_3, basis: [VISION], raised: f.today, status: "requested" } }];
  });
};

/** Both owners were asked by this activity. An answer is not waited for, because only a person gives one. */
const bothAsked: Check = {
  says: `${E1_1_4_3} asked for a ${ASKS.map((a) => a.wants).join(" and a ")}`,
  reads: [REQUESTS],
  check: (f) => {
    const silent = ASKS.filter((a) => !raised(f, a.wants).length).map((a) => a.wants);
    return silent.length ? { ok: false, why: `no request from ${E1_1_4_3} wants ${silent.join(" or ")}` } : { ok: true, why: "both owners were asked to say the vision" };
  },
};

export const program = process(e1_1_4, {
  title: "Establish strategic vision",
  // One try, because a draft of the vision waits on the founder: asking the model again before they answer would only
  // draft the same vision twice.
  maxTries: 1,
  inputs: [
    { type: "strategy/problem", required: true },
    { type: "strategy/constraints", required: true },
    { type: "strategy/goals", required: false },
  ],
  activities: {
    "1.1.4.1": activity({
      title: "Define the strategic vision",
      entry: has("strategy/problem", "strategy/constraints"),
      exit: visionStated,
      tasks: {
        "1.1.4.1.N1": task.worker.generate({ title: "Draft the vision", reads: ["strategy/problem", "strategy/constraints", "strategy/goals", VISION], writes: VISION, schema: Vision.schema, owns: ["statement", "end_state", "horizon"], prompt: prompts.vision }),
      },
    }),
    "1.1.4.2": activity({
      title: "Align stakeholders around strategic vision",
      entry: unwritten,
      exit: unchecked,
      tasks: { "1.1.4.2.N1": task.hole("Draft a profile for each role a stakeholder holds", "no record type holds a stakeholder profile, and the alignment map is compiled from the profiles") },
    }),
    "1.1.4.3": activity({
      title: "Communicate strategic vision to stakeholders",
      entry: both(has(VISION), met("1.1.4.1")),
      exit: bothAsked,
      tasks: {
        "1.1.4.3.N1": task.code.compute({ title: "Ask Marketing and Sales for the message and External Relationships for the stakeholder update", reads: [Vision], mayRead: [Request], act: create(Request), compute: askToTell }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
});
