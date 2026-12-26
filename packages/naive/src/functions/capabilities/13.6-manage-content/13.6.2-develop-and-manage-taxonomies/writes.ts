// What the silent activities of 13.6.2 "Develop and manage taxonomies" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Glossary } from "../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.6.2.1": {
    leaves: "Each thing the business's content must live up to is asked for as one sentence that can be tested, with who answers for it, when it must hold and how it is checked.",
    writes: [
      asks({
        from: "13.6.2.1", wants: Requirement, closes: [1, 4, 6, 7],
        drawn: ["knowledge-article.audience", "knowledge-article.owner", "knowledge-article.review_due", "obligation.title", "obligation.basis"],
        basis: ["knowledge-article/test-how-to-return-an-order", "obligation/test-keep-tax-records"],
        saying: "one thing content must live up to, in a sentence that can be tested, whether it is a must or a should, who answers for it, the phase by which it must hold, and the check that shows it is met",
        about: "Test value: every answer a customer can read names one owner and the day it is read again. It is a must. The test founder answers for it, it holds from the first customers on, and the content check in 13.6.4.5 shows whether it is met.",
      }),
    ],
    reads: [
      {
        record: KnowledgeArticle, for: "what content there is, who reads it, and what it already lacks", needed: true,
        missing: { wait: "Nobody can say what content must live up to before there is any. It opens once the first article is written." },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in",
          status: "approved", audience: "customer", owner: "test-founder", review_due: "2026-06-30",
        },
        poor: { when: "every article is retired", like: { status: "retired" }, then: { wait: "Nothing in use is left to set a demand on. It opens once one article is in use." } },
        changed: { go_on: "A reworded article does not matter, because a demand is on all content and not on one piece. An article for a new kind of reader is picked up when this next runs." },
        taken_back: { mark: "A demand that rested on this article alone is marked, so a person can say whether it is still wanted." },
      },
      {
        record: Obligation, for: "the laws and contracts that say something about what the business keeps or publishes", needed: false,
        missing: { go_on: "Only the needs of the work are asked for, and the result says no law or contract was looked at.", leaves: [] },
        good: {
          id: "test-keep-tax-records", title: "Test value: keep tax records", kind: "tax", authority: "Test tax office", basis: "Test tax act, section 1", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "Nothing is demanded of content because of it.", leaves: [] } },
        changed: { propose_again: "A demand that comes from this law is worded again to match it, for a person to look at beside the old one." },
        taken_back: { mark: "The demand that came from it is marked, because it may no longer be a must." },
      },
    ],
    tries: [],
    left: [{ contents: [2, 3, 5], why: "A requirement has no field yet for the sort of need it is, the kinds of content it covers, or the law or need it comes from." }],
  },
  "13.6.2.3": {
    leaves: "The founder has decided how files are named, the written rules are asked for, and so are the tags and the short forms where files need them.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how files are named, which closes no content by itself, because the policy that holds the rules rests on it",
        fields: {
          id: { set: "how-files-are-named" },
          question: { set: "How do we name our files?" },
          options: { written: ["knowledge-article.title", "knowledge-article.category", "glossary.terms", "marketing-brand.name"], saying: "two or three ways to name a file, each shown on the title of something the business already has" },
          answer: { asked: "Which of these would you find a file by a year from now?" },
          reasons: { asked: "What goes wrong today when someone looks for a file?" },
          decided_by: { asked: "Who settled this?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-files-are-named", question: "How do we name our files?",
          options: ["Date first, then subject: 2026-01-02 return label", "Subject first, then version: return label v2"],
          answer: "Date first, then subject: 2026-01-02 return label",
          reasons: [{ claim: "Test value: two people kept copies called final and nobody knew which was newer", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.2.3", wants: Policy, closes: [1, 2, 3, 4, 8],
        drawn: ["knowledge-article.title", "knowledge-article.status", "marketing-brand.name"], basis: ["knowledge-article/test-how-to-return-an-order"],
        saying: "the way of naming the founder chose, as rules: which files it binds, the parts of a name in order, the characters and length allowed, how a draft and a version are marked, and the days it starts and is read again",
        about: "Test value: a policy on naming files. It binds every file the business shares. The date comes first, then the subject, in small letters with no signs and at most 60 characters. A draft ends in the word draft. It starts on January 5 and is read again in a year.",
      }),
      asks({
        from: "13.6.2.3", wants: VentureDataModel, closes: [5],
        only_when: "a name alone does not find a file, so that files need tags",
        drawn: ["glossary.terms", "knowledge-article.category", "knowledge-article.audience"], basis: ["glossary/test-content-words"],
        saying: "the tags every file must carry, and the values each may take, using only words the business has agreed",
        about: "Test value: every file carries a subject, which is returns, billing or delivery, and a reader, which is staff or customer.",
      }),
      asks({
        from: "13.6.2.3", wants: Glossary, closes: [6],
        only_when: "people shorten words in file names",
        drawn: ["glossary.terms", "knowledge-article.title"], basis: ["glossary/test-content-words", "knowledge-article/test-how-to-return-an-order"],
        saying: "each short form allowed in a file name, with the agreed word it stands for",
        about: "Test value: inv may stand for invoice in a file name. No other short form is in use.",
      }),
    ],
    reads: [
      {
        record: Glossary, for: "the words the business has agreed, which are the only values a tag may take", needed: true,
        missing: { wait: "A tag nobody has agreed the meaning of sorts nothing. It opens once 13.6.2.2 has written the first words." },
        good: { package: "test-content-words", terms: [{ term: "return", meaning: "Test value: goods a customer sends back" }] },
        poor: { when: "it holds no words", like: { terms: [] }, then: { wait: "It opens once 13.6.2.2 has agreed at least one word to sort content by." } },
        changed: { propose_again: "A renamed or dropped word gives a new list of tags beside the old one. File names stay as they are, since names already in use are worth more than tidy ones." },
        taken_back: { mark: "Every tag that uses the word is marked, so a person can choose what those files are sorted under." },
      },
      {
        record: KnowledgeArticle, for: "real titles to try each way of naming on", needed: false,
        missing: { go_on: "The ways of naming are shown on made-up files, and the result says so.", leaves: [] },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in",
          status: "approved", audience: "customer", category: "returns",
        },
        poor: { when: "it is retired", like: { status: "retired" }, then: { go_on: "It is left out of the samples, because nobody looks for it any more.", leaves: [] } },
        changed: { go_on: "It was only a sample to choose by. The rule does not rest on what one article says." },
        taken_back: { go_on: "The rule stands without that sample." },
      },
      {
        record: MarketingBrand, for: "how the business writes its own name, for files that leave the business", needed: false,
        missing: { go_on: "The rules say nothing about the business's name in a file, and the result says no brand was read.", leaves: [] },
        good: { version: "1", venture: "test-business", name: "Test Business" },
        poor: { when: "it does not give the name as the business writes it", like: { name: "" }, then: { go_on: "The rules leave the name out of file names until it is settled.", leaves: [] } },
        changed: { propose_again: "Only a change of the name matters. The rule on the name is then worded again, and files already sent keep theirs." },
        taken_back: { mark: "The rule on the name is marked. The rest of the rules do not rest on it." },
      },
    ],
    tries: [],
    left: [{ contents: [7], why: "A policy rule has no field yet for one name that follows it and one that breaks it." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
