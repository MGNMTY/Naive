// 13.5.3.4 "Leverage and enhance IT for KM approaches", as ./writes.ts says it: a person decides whether the tool that holds the
// knowledge is improved, bought or built, and what the system then does is asked of the function that runs the systems.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { decided, entries, found, NEW_WAY, show, some, standing, text } from "../kept-knowledge.ts";

export const prompts = {
  improveBuyBuild: {
    id: "improveBuyBuild",
    text: "Weigh three ways to have a tool that keeps and finds what the business knows: improve what is there, buy one, or build one. Write one candidate for each, with the id improve, buy or build, a label that says in a few words what would be done, and in why what it would do for the chosen way of keeping knowledge and what is paid today. Set proposed_by to {\"kind\": \"agent\"}. Use only the outside tools that hold what the business knows, and only the payments made for them. When a tool is failing, say that it must be mended first. Leave improve out when the payment for the tool was cancelled. When no outside tool is on record, take the business's own files as the only tool. When no payment is on record, say that today's cost is not known. Do not say which to choose, because a person does.",
  },
  systemDoes: {
    id: "systemDoes",
    text: "Say what the system that keeps the business's knowledge must do for the people who use it, who they are, and which tools and sources in use today it must join up. Follow the choice between improving, buying and building. Work out who uses it from who may read the articles: customers only when an article is for them, and only the people of the business when no article says. Name only tools you are given that hold what the business knows. When there are none, say that no outside tool has to be joined up. If the business has such a system on record already, ask for a change to it and not for a second one.",
  },
} as const;

const TOOL = "tool-for-keeping-knowledge", JOINED = "tools-that-hold-knowledge";
/** The way of keeping knowledge the tool has to serve. A choice to stay as things are still needs a tool. */
const way = (f: Facts): Rec | undefined => decided(f, NEW_WAY);
const tools = (f: Facts): readonly Rec[] => all(f, Connection).filter((r) => r.value["status"] !== "revoked");
/** What is paid for by this function and by the one that runs the systems. The worker is told to use only what pays for a tool that holds knowledge. */
const paid = (f: Facts): readonly Rec[] => all(f, SpendRegister).filter((r) => ["capabilities", "it"].includes(text(r, "function")));

export const a13_5_3_4 = activity({
  title: "Leverage and enhance IT for KM approaches",
  entry: found(DecisionRecord, "a decided way of keeping knowledge, for a tool to serve", way),
  exit: leftBehind("a person decided whether to improve, buy or build the tool that holds the knowledge, and what the system does is asked for", [
    { record: DecisionRecord, which: (r) => r.id === TOOL, fields: ["id", "question", "candidates", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Request, which: requestsFor(Service, JOINED), fields: RAISED },
  ], [Connection, KnowledgeArticle, SpendRegister]),
  tasks: {
    "13.5.3.4.N1": leaving(task.worker.generate({
      title: "Weigh improving, buying and building", act: create(DecisionRecord, "id", { ids: [TOOL] }), reads: [DecisionRecord], mayRead: [Connection, SpendRegister], prompt: prompts.improveBuyBuild, fills: ["candidates"],
      refuse: (d) => { const ids = entries(d, "candidates").map((c) => c["id"]); return ["buy", "build"].every((x) => ids.includes(x)) && ids.every((x) => x === "improve" || x === "buy" || x === "build") ? null : "the candidates are not improve, buy and build"; },
      each: (f) => [{ about: TOOL, inputs: { way_of_keeping_knowledge: show(some(way(f)), "answer"), outside_tools: show(tools(f), "title", "status"), payments: show(paid(f), "purpose", "amount", "currency", "cadence", "status") }, fixed: {
        id: TOOL, question: "Do we improve the tools we have, buy one or build one, to keep and find what we know?", status: "open",
      } }],
    }), ["answer", "reasons", "decided_by"]),
    "13.5.3.4.N2": task.person({
      title: "Choose whether to improve, buy or build", act: create(DecisionRecord, "id", { ids: [TOOL] }), reads: [DecisionRecord], mayRead: [Connection, SpendRegister],
      only: stillToSay([TOOL], ["answer", "reasons", "decided_by"]), asks: { id: "tool", text: "Which do you choose for keeping and finding what you know: improve, buy or build? What settled it, and who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
      refuses: (r) => { const ids = entries(r, "candidates").map((c) => String(c["id"])); return ids.includes(text(r, "answer")) ? null : `the answer has to be one of ${ids.join(", ")}`; },
    }),
    "13.5.3.4.N3": request({
      title: "Ask for what the system must do", from: "13.5.3.4", wants: Service, subject: JOINED, reads: [DecisionRecord], mayRead: [KnowledgeArticle, Connection], prompt: prompts.systemDoes,
      due: (f) => {
        const choice = all(f, DecisionRecord).filter((r) => r.id === TOOL && r.value["status"] === "decided");
        return choice.length ? [{
          inputs: { way_of_keeping_knowledge: show(some(way(f)), "answer"), choice_of_tool: show(choice, "candidates", "answer", "reasons"), articles_may_be_read_by: [...new Set(standing(f).flatMap((r) => text(r, "audience") || []))], outside_tools: show(tools(f), "title", "status", "authoritative_for") },
          basis: [...basisOf(DecisionRecord, some(way(f))), ...basisOf(KnowledgeArticle, standing(f)), ...basisOf(Connection, tools(f))],
        }] : [];
      },
    }),
  },
});
