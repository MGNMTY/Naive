// marketing-and-sales 3.3.7 "Develop and manage packaging strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_7 } from "./element.ts";
import { create, modify, own } from "../../../../engine/program/acts.ts";
import { activity, ofOwn, process, task } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { optionsWrong, settled as settledOptions, toDraw, toDrawAgain, toPackage, withPatches, wrongOptions } from "./3.3.7.1-plan-packaging-strategy/packaging-options.ts";
import { toOpen, toWeigh, untold, wrongFinding } from "./3.3.7.2-test-packaging-options/what-the-tests-showed.ts";
import { chosen, reworded, toSendOn, unasked } from "./3.3.7.3-execute-packaging-strategy/packaging-request.ts";
import { changeWrong, proposal, settled as settledChange, someTrouble, toAsk, toAskAgain, toQuestionAnswer, wrongProposal, wrongQuestion } from "./3.3.7.4-refine-packaging/package-change.ts";
import { CHANGE, FIRST } from "./packaging-decisions.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  packagingOptions: {
    id: "packagingOptions",
    text: "A person will decide how one product is packaged and for whom. Write only the options they choose from, in candidates: at least two that truly differ, best first. Give each an id of a few plain words, a label that says what is in the package, how it is presented and, when it is aimed at a segment, for whom, and a why. Build the why only from what you were shown: what the segment's definition says about how they buy, what a service sold with the product brings, how the price of a package compares with its cost, and what the business wants to be known for. Say nothing about cost, or whether an option pays, for a package shown without a cost. Say nothing about fitting the brand when known_for is empty. When no segment is shown, say what the package is for and name no group. Name no service that is not shown. Look at lists. When a list has a line that sells the package an option describes, give that option a patch with one entry: the file of that list, the field packages, and in value the one package, with its line, its segment when it is aimed at one, its parts and its presentation. Name every part by the words in the includes of the line or of a service, or by the product's name. Say for each the role it plays and why: main-draw for what makes people buy, supporting, sold-apart, or left-out for what a service would bring and this package leaves out. When no line sells it, give the option no patch and leave it in words. In proposed_by write the kind agent. Every number you write must be one you were shown. When options_now is there, keep word for word every option and part that still holds, under its own id, and change only what no longer does.",
  },
  packagingFindings: {
    id: "packagingFindings",
    text: "A person will choose between the packaging options below, and tests of them are in. Write only the reasons of that decision. Take each result of each test in turn and give one reason for it: which option it is about, whether it reached what it had to, and what drew people in or put them off as its note says, citing the test with the result's locator. It is for the option when its verdict is pass, and against it when its verdict is fail. For each option no measure is about, give one reason of kind context that says no test of it is on record, citing a test with the locator measures. Last, hold who took part against the definition of the segment the package is for. When the definition says plainly who belongs in it, give one reason that says whether the people who took part do, of kind context when they do and against when they do not, citing the segment with the locator definition. Leave that reason out when no segment is shown, or when its definition would fit nearly anyone. Name each record by the ref you were given. Every number you write must be one you were shown. Name no person. When reasons_now is there, keep word for word every reason that still holds and change only what no longer does. Write one short, plain sentence for each claim.",
  },
  packageChange: {
    id: "packageChange",
    text: "Customers have used a package and some met trouble. Read each case and keep only those whose own words are about the package: how it arrived, opened, held or looked. When none is, answer with an empty array. Otherwise write the question for a person whether to change the package, with three fields. In candidates, first the package as it is, with the id keep, a label that begins with Keep and says the package in use, and a why. Then, for each cause on record in root_cause, a change that would answer that cause, under an id of a few plain words, with the cause in its why and the refs of its cases in evidence. When no case about the package has a root_cause, put forward no change: the one other option has the id find-cause, says to find out why it happened before changing it, and says in its why that no cause is on record and that whoever handles the case, named by its id, in Customer Service looks for it and writes it on the case. Give it the refs of those cases in evidence. In proposed_by write the kind agent. In reasons, say why a change is worth making now, one reason for each kind of trouble, citing its cases with the locator root_cause, or summary when there is none. In outcomes, say what should be better afterwards and, in measure, how that is checked. Every number you write must be one you were shown. Name no person. When question_now is there, keep word for word whatever still holds and change only what no longer does.",
  },
  packageAnswerAgain: {
    id: "packageAnswerAgain",
    text: "A person has decided whether to change a package, and the decision stands. Its cases may have been put right since. Read the cause each case gives now beside the reasons the person had then. When the option they chose no longer answers the cause on record, or they chose to find the cause first and one is on record now, write the record with the field proposed, whose answer is the id of the option that answers it. When none of the options does, write that one new option in candidates, under an id of its own, with a label, a why that gives the cause, the refs of its cases in evidence and the kind agent in proposed_by, and answer with its id. A person approves it or not. Answer with an empty array when the option they chose still answers the cause, or when no cause is on record. When waiting_answer is there, write it again if it still fits.",
  },
} as const;

/** The questions of this process, by how their ids begin: each product's first one, and each whether to change its package. */
const FIRSTS = { ids: [FIRST] as [string] }, CHANGES = { ids: [CHANGE] as [string] }, CARRIED = { ids: ["wants-product-"] as [string] };
const DECISIONS = own(DecisionRecord, [FIRST, CHANGE]), REQUESTS = own(Request, CARRIED.ids);
/** What an option may be built from. The question is put without any of them, so none is waited for. */
const MADE_FROM = [ServiceOffer, ValidationPricing, Segment, MarketingBrand, PriceList];

export const program = process(e3_3_7, {
  title: "Develop and manage packaging strategy",
  activities: {
    "3.3.7.1": activity({
      title: "Plan packaging strategy",
      entry: needs("a product is being built or on sale", [Product], (f) => toPackage(f).length > 0),
      exit: ofOwn("3.3.7", nothingWrong("each product being built or on sale has a question how to package it, and until a person answers its options fit the records as they are now", [Product, DecisionRecord], optionsWrong("3.3.7.1.N1", "3.3.7.1.N2")), DECISIONS),
      // What is there is brought up to date before anything new is drafted, so a question is never drafted twice in one run.
      tasks: {
        "3.3.7.1.N1": task.worker.generate({
          title: "Draw up again the options of each question that is not opened yet", act: modify(DecisionRecord, ["question", "candidates"], FIRSTS),
          reads: [Product], mayRead: MADE_FROM, fills: ["id", "candidates"], prompt: prompts.packagingOptions, each: toDrawAgain, refuse: wrongOptions, finish: settledOptions,
        }),
        "3.3.7.1.N2": task.worker.generate({
          title: "Draft the question how to package each product, with its options", act: create(DecisionRecord, "id", FIRSTS),
          reads: [Product], mayRead: MADE_FROM, fills: ["id", "candidates"], prompt: prompts.packagingOptions, each: toDraw, refuse: wrongOptions, finish: settledOptions,
        }),
        "3.3.7.1.N3": task.code.compute({
          title: "Bring the change each option of an opened question carries up to date with its price list", act: modify(DecisionRecord, ["candidates"], FIRSTS),
          reads: [Product], mayRead: [PriceList, DECISIONS], compute: withPatches,
        }),
      },
    }),
    "3.3.7.2": activity({
      title: "Test packaging options",
      entry: ofOwn("3.3.7", needs("a packaging decision with at least two options waits, and a test planned for it has results", [DecisionRecord, PreRegistration], (f) => toWeigh(f).length > 0), DECISIONS),
      exit: ofOwn("3.3.7", nothingWrong("each packaging decision whose tests have results is put to a person with what they showed", [DecisionRecord, PreRegistration], untold("3.3.7.2.N1")), DECISIONS),
      tasks: {
        "3.3.7.2.N1": task.worker.generate({
          title: "Write what the tests showed on each packaging decision, and open it to a person", act: modify(DecisionRecord, ["reasons", "status"], FIRSTS),
          reads: [PreRegistration], mayRead: [Product, Segment], fills: ["id", "reasons"], prompt: prompts.packagingFindings, each: toOpen, refuse: wrongFinding,
        }),
      },
    }),
    "3.3.7.3": activity({
      title: "Execute packaging strategy",
      entry: ofOwn("3.3.7", needs("a person has chosen a new package for a product that has a record and is not retired", [DecisionRecord, Product], chosen), DECISIONS, REQUESTS),
      exit: ofOwn("3.3.7", nothingWrong("each package a person chose has a request to put it on its product, in the words of the answer as it is now", [DecisionRecord, Product, Request], unasked), DECISIONS, REQUESTS),
      tasks: {
        "3.3.7.3.N1": task.code.compute({
          title: "Say in each request nobody has answered what the decision says now", act: modify(Request, ["about"], CARRIED),
          reads: [DECISIONS, Product], mayRead: [REQUESTS], compute: reworded,
        }),
        "3.3.7.3.N2": task.code.compute({
          title: "Ask Products to put each chosen package on its product", act: create(Request, "id", CARRIED),
          reads: [DECISIONS, Product], mayRead: [REQUESTS], compute: toSendOn,
        }),
      },
    }),
    "3.3.7.4": activity({
      title: "Refine packaging",
      entry: ofOwn("3.3.7", needs("a person has chosen a package and a customer has met trouble", [DecisionRecord, SupportCase], someTrouble), DECISIONS),
      exit: ofOwn("3.3.7", nothingWrong("each question whether to change a package rests on the cases there are, and no new trouble with a package is left unread", [DecisionRecord, SupportCase], changeWrong("3.3.7.4.N1", "3.3.7.4.N2", "3.3.7.4.N3")), DECISIONS),
      tasks: {
        "3.3.7.4.N1": task.worker.generate({
          title: "Write each question nobody has answered again from the package and the cases as they are now", act: modify(DecisionRecord, ["candidates", "reasons", "outcomes"], CHANGES),
          reads: [SupportCase], fills: ["id", "candidates", "reasons", "outcomes"], prompt: prompts.packageChange, each: toAskAgain, refuse: wrongQuestion, finish: settledChange,
        }),
        "3.3.7.4.N2": task.worker.generate({
          title: "Draft the question whether to change a package customers met trouble with", act: create(DecisionRecord, "id", CHANGES),
          reads: [SupportCase], fills: ["id", "candidates", "reasons", "outcomes"], prompt: prompts.packageChange, each: toAsk, refuse: wrongQuestion, finish: settledChange,
        }),
        "3.3.7.4.N3": task.worker.generate({
          title: "Put another change beside an answer whose case was put right", act: modify(DecisionRecord, ["candidates", "proposed"], CHANGES),
          reads: [SupportCase], fills: ["id", "candidates", "proposed"], prompt: prompts.packageAnswerAgain, each: toQuestionAnswer, refuse: wrongProposal, finish: proposal,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
});
