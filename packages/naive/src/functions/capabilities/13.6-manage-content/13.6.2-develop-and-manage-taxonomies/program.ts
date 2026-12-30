// capabilities 13.6.2 "Develop and manage taxonomies". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.6.2.1 and 13.6.2.3 do what ./writes.ts says of them. 13.6.2.2 is not written yet.

import { e13_6_2 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Glossary } from "../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  contentDemands: {
    id: "contentDemands",
    text: "Ask for each thing the business's content must live up to. Give each demand as one sentence that can be tested, with whether it is a must or a should, who answers for it, the phase of the business by which it must hold, and the check that shows it is met. Take them from the needs of the work, such as who reads the articles, whether each has an owner and when it is read again, and from each law or contract you are given that says something about what is kept or published. One whose status is not-applicable sets no demand. When no law or contract is given at all, say that none was looked at. Leave open what the records do not say, and say that it is open.",
  },
  waysToName: {
    id: "waysToName",
    text: "Give two or three ways to name the files of the business. Say each way in a few words and show it on the title under sample, or on a made-up file when there is no sample. Use words the business has agreed where they fit, and write the name of the business only as the brand gives it. Do not say which is best, because a person chooses. A title under no_longer_used must not appear.",
  },
  namingRules: {
    id: "namingRules",
    text: "The way files are named has been decided. Ask for a policy that writes it down as rules: which files it binds, the parts of a name in order, the characters and the length allowed, how a draft and a version are marked, and the days it starts and is read again. Under brand_name is how the business writes its own name: say how it is written in a file that leaves the business. When there is no brand_name, say nothing about the name. A title under no_longer_used is no example to follow.",
  },
  fileTags: {
    id: "fileTags",
    text: "Files are sorted by more than their name shows. Ask for the tags every file must carry and the values each may take. A value may use only the words under agreed_words, and the readers the articles are for. Say how many words are agreed so far when they do not cover every category.",
  },
} as const;

const WORDS = placeOf(Glossary), ARTICLES = placeOf(KnowledgeArticle);
const inUse = (f: Facts): readonly Rec[] => all(f, KnowledgeArticle).filter((r) => r.value["status"] === "approved");
const articleInUse: Guard = { says: `${ARTICLES} holds an article that is in use (${KnowledgeArticle.id})`, reads: [ARTICLES], holds: (f) => inUse(f).length > 0 };
/** The lists of agreed words that hold a word. */
const agreed = (f: Facts): readonly Rec[] => all(f, Glossary).filter((r) => Array.isArray(r.value["terms"]) && r.value["terms"].length > 0);
const wordsAgreed: Guard = { says: `${WORDS} holds a word the business has agreed`, reads: [WORDS], holds: (f) => agreed(f).length > 0 };
/** The brand that gives the business's name as it is written, or none. */
const named = (f: Facts): readonly Rec[] => all(f, MarketingBrand).filter((r) => typeof r.value["name"] === "string" && r.value["name"] !== "");
const terms = (f: Facts) => agreed(f).flatMap((r) => r.value["terms"]);
/** The one article whose title shows how a name would look, or none. */
const sample = (f: Facts): readonly Rec[] => inUse(f).slice(0, 1);
const sorted = (f: Facts): readonly Rec[] => inUse(f).filter((r) => r.value["category"] !== undefined);
const retired = (f: Facts) => all(f, KnowledgeArticle).filter((r) => r.value["status"] === "retired" || r.value["status"] === "superseded").map((r) => ({ title: r.value["title"], category: r.value["category"], status: r.value["status"] }));
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
const NAMED = "how-files-are-named";
/** What the choice was shown on, and what was known of the business's name. */
const shownOn = (f: Facts): string => {
  const article = sample(f)[0], brand = named(f)[0];
  return `${article ? `Shown on the title of ${article.id}.` : "Shown on made-up files, because no article is in use."} ${brand ? `The brand writes the name as ${String(brand.value["name"])}.` : all(f, MarketingBrand).length ? "The brand does not give the name yet." : "No brand was read."}`;
};

export const program = process(e13_6_2, {
  title: "Develop and manage taxonomies",
  activities: {
    "13.6.2.1": activity({
      title: "Determine content management requirements",
      entry: articleInUse,
      exit: leftBehind("what content must live up to is asked for", [{ record: Request, which: requestsFor(Requirement, "content"), fields: RAISED }], [Obligation]),
      tasks: {
        "13.6.2.1.N1": request({
          title: "Ask for what content must live up to", from: "13.6.2.1", wants: Requirement, subject: "content", reads: [KnowledgeArticle], mayRead: [Obligation], prompt: prompts.contentDemands,
          due: (f) => [{
            inputs: { articles: show(inUse(f), "title", "audience", "owner", "review_due"), laws_and_contracts: show(all(f, Obligation), "title", "basis", "status", "owner") },
            basis: [...basisOf(KnowledgeArticle, inUse(f)), ...basisOf(Obligation, all(f, Obligation).filter((r) => r.value["status"] !== "not-applicable"))],
          }],
        }),
      },
    }),
    "13.6.2.2": activity({
      title: "Define content taxonomies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.6.2.3": activity({
      title: "Define file naming standards and tagging requirements",
      entry: wordsAgreed,
      exit: leftBehind("a person decided how files are named, and the written rules are asked for", [
        { record: DecisionRecord, which: (r) => r.id === NAMED, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status", "note"] },
        { record: Request, which: requestsFor(Policy, "file-names"), fields: RAISED },
        { record: Request, which: requestsFor(VentureDataModel, "tags-on-files"), fields: RAISED, unless: "no article in use has a category" },
        { record: Request, which: requestsFor(Glossary, "short-forms-in-file-names"), fields: RAISED, unless: "nobody shortens words in file names" },
      ], [KnowledgeArticle, MarketingBrand]),
      tasks: {
        "13.6.2.3.N1": leaving(task.worker.generate({
          title: "List the ways files could be named", act: create(DecisionRecord, "id", { ids: [NAMED] }), reads: [Glossary], mayRead: [KnowledgeArticle, MarketingBrand], prompt: prompts.waysToName, fills: ["options"],
          each: (f) => [{
            about: NAMED, inputs: { today: f.today, sample: show(sample(f), "title", "category"), no_longer_used: retired(f), agreed_words: terms(f), brand_name: named(f)[0]?.value["name"] },
            fixed: { id: NAMED, question: "How do we name our files?", status: "open", note: shownOn(f) },
          }],
        }), ["answer", "reasons", "decided_by"]),
        "13.6.2.3.N2": task.person({
          title: "Choose how files are named", act: create(DecisionRecord, "id", { ids: [NAMED] }), reads: [Glossary],
          asks: { id: "naming", text: "Which of these would you find a file by a year from now, what goes wrong today when someone looks for a file, and who settled this?" },
          only: (r) => r.id === NAMED && r.value["status"] === "open", fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.6.2.3.N3": request({
          title: "Ask for the rules on file names", from: "13.6.2.3", wants: Policy, subject: "file-names", reads: [DecisionRecord], mayRead: [KnowledgeArticle, MarketingBrand], prompt: prompts.namingRules,
          due: (f) => [{
            inputs: { today: f.today, decision: show(all(f, DecisionRecord).filter((r) => r.id === NAMED), "options", "answer", "reasons"), sample: show(sample(f), "title", "status"), no_longer_used: retired(f), brand_name: named(f)[0]?.value["name"] },
            basis: [...basisOf(KnowledgeArticle, sample(f)), ...basisOf(MarketingBrand, named(f))],
          }],
        }),
        "13.6.2.3.N4": request({
          title: "Ask for the tags on files", from: "13.6.2.3", wants: VentureDataModel, subject: "tags-on-files", reads: [Glossary], mayRead: [KnowledgeArticle], prompt: prompts.fileTags,
          due: (f) => { const rs = sorted(f); return rs.length ? [{ inputs: { agreed_words: terms(f), articles: show(rs, "category", "audience") }, basis: [...basisOf(Glossary, agreed(f)), ...basisOf(KnowledgeArticle, rs)] }] : []; },
        }),
        ...Object.fromEntries(requestInTheirWords({
          title: "Prepare the ask for short forms", from: "13.6.2.3", wants: Glossary, subject: "short-forms-in-file-names", reads: [Glossary], mayRead: [KnowledgeArticle],
          question: { id: "shortForms", text: "Which short forms do people use in file names, and what does each stand for? Say no when nobody shortens words." },
          due: (f) => [{ basis: [...basisOf(Glossary, agreed(f)), ...basisOf(KnowledgeArticle, inUse(f))] }],
        }).map((t, n) => [`13.6.2.3.N${5 + n}`, t])),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Obligation, ["title", "basis", "status"]), changed(Glossary, ["terms"]), changed(MarketingBrand, ["name"])],
});
