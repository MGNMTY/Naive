// 13.9.3.6 "Provide EHS support": an answer about health or safety that others will need again, kept with nothing in it about who
// asked. It does what ./writes.ts says of it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { duties, show } from "../ehs-parts.ts";

/** The prompt this activity sends, beside the task that sends it (B15 rule 8). */
export const prompts = {
  whatEntitles: {
    id: "whatEntitles",
    text: "A person has written down an answer about health or safety. Under cause, name the rule of the business or the law that entitles people to this answer, using only the policies and duties you are given and only those that are about it. Quote a rule only from a policy that is approved. When the policy is still a draft, say that the rule of the business is still a draft. When there is no policy, say that the business has no rule on this yet. When no duty is on record, say that no law on this is on record, and never that there is none. Do not promise what a duty that does not apply asks for. Under environment, say who the answer holds for, taken from the scope of the approved policy, and leave it out when no policy is approved. Write nothing about who asked, or about anybody's health.",
  },
} as const;

const ANSWER = "answer-on-safety";
const ours = (r: Rec): boolean => r.id.startsWith(ANSWER);
/** The id of a new answer: the day it is given, and a number when it is not the first that day. None while an earlier one does not say what it rests on, because that one is finished first. */
const newAnswer = (f: Facts): string | null => {
  const id = `${ANSWER}-${f.today}`, today = all(f, KnowledgeArticle).filter((r) => r.id.startsWith(id));
  if (today.some((r) => r.value["cause"] === undefined)) return null;
  return today.length ? `${id}-${today.length + 1}` : id;
};
/** People need help before the rules are written, so nothing has to be on record first. */
const anytime: Guard = { says: "somebody asked for help with health or safety", reads: [], holds: () => true };
/** Rules about money, privacy, partners and systems do not say how people work safely. */
const ELSEWHERE: readonly unknown[] = ["treasury", "accounting", "budget", "pricing", "privacy", "partner", "it"];
const rules = (f: Facts): readonly Rec[] => all(f, Policy).filter((r) => !ELSEWHERE.includes(r.value["topic"]) && r.value["status"] !== "superseded" && r.value["status"] !== "retired");
const approved = (f: Facts): boolean => rules(f).some((r) => r.value["status"] === "approved");
/** Whether a drafted answer has to say who it holds for and does not yet. Once a policy is approved, that policy says it. */
const saysNotForWhom = (r: Rec, f: Facts): boolean => approved(f) && r.value["status"] === "draft" && r.value["environment"] === undefined;

export const keepsTheAnswer = activity({
  title: "Provide EHS support",
  entry: anytime,
  exit: leftBehind("an answer about health or safety that others will need again is kept as an article", [
    {
      record: KnowledgeArticle, which: ours, fields: ["id", "title", "issue", "resolution", "cause", "audience", "owner", "status"],
      wrong: (r, f) => (saysNotForWhom(r, f) ? "has no environment, which says who the answer holds for" : null),
    },
  ], [Policy, Obligation]),
  tasks: {
    "13.9.3.6.N1": leaving(task.code.compute({
      title: "Open an article for the answer", act: create(KnowledgeArticle, "id", { ids: [ANSWER] }), reads: [], mayRead: [KnowledgeArticle],
      compute: (f) => { const id = newAnswer(f); return id === null ? [] : [{ id, value: { id, audience: "internal", status: "draft" } }]; },
    }), ["title", "issue", "resolution", "owner"]),
    "13.9.3.6.N2": task.person({
      title: "Write down the answer", act: create(KnowledgeArticle, "id", { ids: [ANSWER] }), reads: [],
      asks: { id: "answer", text: "What would someone type to find this answer? What did they need or notice, leaving out who asked and anything about their health? What did you tell them to do, and what was done about it? Who answers the next question like this? A question about one person's health is answered in private, so say no to keeping it here." },
      only: ours, fill: ["title", "issue", "resolution", "owner"], confirm: {},
    }),
    "13.9.3.6.N3": task.worker.generate({
      title: "Say which rule or law the answer rests on", act: modify(KnowledgeArticle, ["environment", "cause"], { ids: [ANSWER] }), reads: [KnowledgeArticle], mayRead: [Policy, Obligation], prompt: prompts.whatEntitles, fills: ["environment", "cause"],
      each: (f) => all(f, KnowledgeArticle).filter((r) => ours(r) && (r.value["cause"] === undefined || saysNotForWhom(r, f))).map((r) => ({
        about: r.id, inputs: { answer: show([r], "title", "issue", "resolution"), policies: show(rules(f), "title", "status", "scope", "rules"), duties: show(duties(f), "title", "basis", "status") }, fixed: { id: r.id },
      })),
      refuse: (r, f) => (r.value["environment"] !== undefined && !approved(f) ? "no policy is approved, so nothing says who the answer holds for: leave environment out" : null),
    }),
  },
});
