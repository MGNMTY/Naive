// 13.6.1.5 "Assess content management IT needs and engage IT function": where the content lives, and what a tool for it takes.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { decided, decision, inUse, listOf, paidNow, settled, show, strategy, systems, type Way } from "./content-parts.ts";

export const prompts = {
  placesForContent: {
    id: "placesForContent",
    text: "List the tools that could hold the content. One is always to keep what there is, with the id keep. Give each a short id in small letters and hyphens, a label that names it with its price, and as why where it runs, what it lets a model do with the content, and how the business gets its content back out. Set proposed_by to the kind agent. A system whose status is declared was named and never connected, so do not call it one that works. When no system or no price is on record for what there is, say so. When a charge depends on use, say that the figure is only the last charge. Say that a price of a new tool is a guess unless the records hold it.",
  },
  toolUsers: {
    id: "toolUsers",
    text: "These articles are for one kind of reader, named under audience: customer is a customer of the business, internal is its own staff, public is anybody. Write the name of that group as the business would call it, in a few words. Name no person who only reads.",
  },
  toolNeeds: {
    id: "toolNeeds",
    text: "Ask for what a tool that holds the content must do. Give each need as one thing the tool must do and the test that will show that it does. Rest on what the content is for, who reads the articles and when they are read again. When there are no articles, say that the content is still to be written.",
  },
  toolNeighbours: {
    id: "toolNeighbours",
    text: "Ask for the systems a content tool has to work with to be put on record, and what passes between it and each one. Use only the systems you are given. One whose status is declared was named and still has to be connected, so say that.",
  },
  contentDuties: {
    id: "contentDuties",
    text: "Some of the articles are for people outside the business. Say whom they are for and who can reach the systems that hold content, and ask which duties on security and privacy follow from that. When a system names nobody who may read or change what is in it, say so. When no system is on record, say that nobody can tell who reaches the content. State no duty yourself.",
  },
  toolCost: {
    id: "toolCost",
    text: "Ask for the cost of the tool that was chosen to be put in the budget: what it costs to buy and to run, month by month, beside what is paid today and to whom. Say what the content is for. When nothing is on record as paid today, ask for it to be found out. When a charge depends on use, name the last charge and ask for a likely range for a year.",
  },
  toolWanted: {
    id: "toolWanted",
    text: "Ask for the tool that was chosen to be set up. Say what the business needs it for, that the function which looks after the content is asking, by which day it is needed, and what waits until it is there. Take the day from the due date of the decision, and when it has none, say that no day is set. Say which finished articles have to be moved into it. An article is finished when its status is approved. When none is finished, say that nothing has to be moved, and when there are no articles, that the content is still to be written.",
  },
} as const;

const LIVES = "where-content-lives", USES = "content-tool-";
/** Whether a system that is connected already keeps the articles, so no other tool is wanted. */
const housed = (f: Facts): boolean => systems(f).some((s) => s.value["status"] === "connected" && listOf<{ readonly record?: unknown }>(s, "authoritative_for").some((a) => a.record === KnowledgeArticle.id));
/** The articles in use and those still being written. */
const kept = (f: Facts): readonly Rec[] => all(f, KnowledgeArticle).filter((r) => r.value["status"] !== "retired" && r.value["status"] !== "superseded");
const outside = (f: Facts): readonly Rec[] => kept(f).filter((r) => r.value["audience"] === "customer" || r.value["audience"] === "public");
const audiences = (f: Facts): readonly string[] => [...new Set(kept(f).flatMap((r) => (typeof r.value["audience"] === "string" ? [r.value["audience"]] : [])))];
/** The tool a person chose, whole. */
const chosen = (f: Facts) => { const d = all(f, DecisionRecord).find((r) => r.id === LIVES); return listOf<Way>(d, "candidates").find((w) => w.id === d?.value["answer"]); };
const paid = (f: Facts) => show(paidNow(f), "vendor", "purpose", "amount", "currency", "cadence", "status");
/** What an ask about a new tool gives, or none while a system keeps the articles. */
const whileUnhoused = <T>(f: Facts, one: T): readonly T[] => (housed(f) ? [] : [one]);
const KEPT_ALREADY = "a connected system keeps the articles already";

const [places, choose] = decision({
  title: "List the tools that could hold the content", begins: LIVES, id: () => LIVES, question: "Which tool holds our content, and where does it run?", ways: "candidates", always: "keep",
  reads: [DecisionRecord], mayRead: [Connection, SpendRegister], prompt: prompts.placesForContent,
  inputs: (f) => ({ content_is_for: strategy(f)[0]?.value["answer"], systems: show(systems(f), "title", "status", "authoritative_for", "exit"), paid_today: paid(f) }),
  asks: { id: "tool", text: "Which one do you choose, by its id, what settled it, are you content with what a model may do with it, and who made this decision?" },
});

export const tools = activity({
  title: "Assess content management IT needs and engage IT function",
  entry: settled,
  exit: leftBehind("a person decided where the content lives, and what a new tool takes is asked for", [
    { record: DecisionRecord, which: (r) => r.id === LIVES, fields: decided("candidates") },
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(USES), fields: ["id", "name", "interest", "needs", "status"], unless: "no article shows who reads the content, or a connected system keeps the articles already" },
    { record: Request, which: requestsFor(Requirement, "content-tool"), fields: RAISED, unless: KEPT_ALREADY },
    { record: Request, which: requestsFor(ConfigurationItem, "systems-the-content-tool-works-with"), fields: RAISED, unless: "no outside system is on record" },
    { record: Request, which: requestsFor(Obligation, "security-and-privacy-of-content"), fields: RAISED, unless: "no article is for customers or the public" },
    { record: Request, which: requestsFor(Budget, "content-tool"), fields: RAISED, unless: KEPT_ALREADY },
    { record: Request, which: requestsFor(ServiceRequest, "content-tool"), fields: RAISED, unless: KEPT_ALREADY },
  ], [KnowledgeArticle, Connection, SpendRegister]),
  tasks: {
    "13.6.1.5.N1": places,
    "13.6.1.5.N2": choose,
    "13.6.1.5.N3": leaving(task.worker.generate({
      title: "Name each group that uses the content", act: create(ProjectStakeholderRegister, "id", { ids: [USES] }), reads: [], mayRead: [KnowledgeArticle, Connection], prompt: prompts.toolUsers, fills: ["name"],
      each: (f) => (housed(f) ? [] : audiences(f)).map((audience) => {
        const id = `${USES}${audience}`;
        return { about: id, inputs: { audience, articles: show(kept(f).filter((r) => r.value["audience"] === audience), "title", "owner") }, fixed: { id, status: "proposed" } };
      }),
    }), ["interest", "needs"]),
    "13.6.1.5.N4": task.person({
      title: "Say what each group gains, loses and needs", act: create(ProjectStakeholderRegister, "id", { ids: [USES] }), reads: [],
      asks: { id: "users", text: "What does each of these groups gain or lose if the content tool changes, and what must it be able to do with it from the first day?" },
      only: (r) => r.id.startsWith(USES), fill: ["interest", "needs"], confirm: {},
    }),
    "13.6.1.5.N5": request({
      title: "Ask for what the tool must do", from: "13.6.1.5", wants: Requirement, subject: "content-tool", reads: [DecisionRecord], mayRead: [KnowledgeArticle, Connection], prompt: prompts.toolNeeds,
      due: (f) => whileUnhoused(f, { inputs: { content_is_for: strategy(f)[0]?.value["answer"], chosen: chosen(f), articles: show(kept(f), "audience", "review_due") }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(KnowledgeArticle, kept(f))] }),
    }),
    "13.6.1.5.N6": request({
      title: "Ask for the systems the tool works with", from: "13.6.1.5", wants: ConfigurationItem, subject: "systems-the-content-tool-works-with", reads: [DecisionRecord], mayRead: [Connection], prompt: prompts.toolNeighbours,
      due: (f) => (systems(f).length ? [{ inputs: { chosen: chosen(f), systems: show(systems(f), "title", "authoritative_for", "status") }, basis: basisOf(Connection, systems(f)) }] : []),
    }),
    "13.6.1.5.N7": request({
      title: "Ask which duties the content brings", from: "13.6.1.5", wants: Obligation, subject: "security-and-privacy-of-content", reads: [], mayRead: [KnowledgeArticle, Connection], prompt: prompts.contentDuties,
      due: (f) => (outside(f).length ? [{ inputs: { articles: show(outside(f), "title", "audience"), systems: show(systems(f), "title", "access") }, basis: [...basisOf(KnowledgeArticle, outside(f)), ...basisOf(Connection, systems(f))] }] : []),
    }),
    "13.6.1.5.N8": request({
      title: "Ask for the cost of the tool", from: "13.6.1.5", wants: Budget, subject: "content-tool", reads: [DecisionRecord], mayRead: [SpendRegister, Connection], prompt: prompts.toolCost,
      due: (f) => whileUnhoused(f, { inputs: { today: f.today, content_is_for: strategy(f)[0]?.value["answer"], chosen: chosen(f), paid_today: paid(f) }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(SpendRegister, paidNow(f))] }),
    }),
    "13.6.1.5.N9": request({
      title: "Ask for the tool to be set up", from: "13.6.1.5", wants: ServiceRequest, subject: "content-tool", reads: [DecisionRecord], mayRead: [KnowledgeArticle, Connection], prompt: prompts.toolWanted,
      due: (f) => whileUnhoused(f, { inputs: { decision: show(strategy(f), "answer", "due"), chosen: chosen(f), articles: show(kept(f), "title", "status") }, basis: [...basisOf(DecisionRecord, strategy(f)), ...basisOf(KnowledgeArticle, inUse(f))] }),
    }),
  },
});
