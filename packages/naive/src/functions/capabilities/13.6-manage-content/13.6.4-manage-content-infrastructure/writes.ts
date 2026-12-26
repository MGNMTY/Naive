// What the silent activities of 13.6.4 "Manage content infrastructure" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

// Test values that more than one activity reads.
const keepingDecision = {
  id: "how-long-we-keep-content", question: "How long do we keep each kind of content, and what happens to it then?",
  answer: "Test value: keep only what a law or contract asks for, and delete the rest after two years", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
} as const;
const sourceMap = {
  sources: [], records: {},
  rules: [{ record: "knowledge-article", attribute: "*", phase: "*", product: "*", account: "*", actor: "*", system_of_record: "venture", owner: "test-operations" }],
} as const;
const taxDuty = {
  id: "test-keep-tax-records", title: "Test value: keep tax records for seven years", kind: "tax", authority: "Test tax office", basis: "Test tax act, section 1", recurrence: "annual",
  due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
} as const;

export const writes: Specifications = {
  "13.6.4.3": {
    leaves: "Every law and rule the content is held to has an answer, met or not, with one verdict on the whole put on the audit that 13.6.4.4 planned, and each gap found is asked to be closed or carried knowingly.",
    writes: [
      asks({
        from: "13.6.4.3", wants: Audit, closes: [1, 2, 7],
        drawn: ["audit.scope", "audit.criteria", "audit.auditor", "decision-record.answer", "obligation.title", "obligation.basis", "knowledge-article.owner", "knowledge-article.review_due"],
        basis: ["audit/test-content-check-2025", "decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-article/test-how-to-return-an-order"],
        one: "one request to finish the audit that 13.6.4.4 planned. No second audit is asked for",
        saying: "the result to put on the planned audit: what content was looked at, by whom and when, each law and rule it was held to, how many of them were met, and whether the whole is good enough",
        about: "Test value: finish the content check for 2025. Support looked at all twelve articles, the customer details and the tax papers on January 19, against two of our own rules and one law. The law was met, one rule was met in part and one was not. The whole falls short until old customer details are deleted.",
      }),
      asks({
        from: "13.6.4.3", wants: ControlTest, closes: [3], drawn: ["decision-record.answer", "obligation.basis", "knowledge-article.review_due"],
        basis: ["decision-record/how-long-we-keep-content", "knowledge-article/test-how-to-return-an-order"],
        saying: "for each law or rule, how many pieces were looked at, how many failed, and whether it is met, met in part or not met",
        about: "Test value: the rule that every article is read again by its date. Twelve looked at, one late. Met in part.",
      }),
      asks({
        from: "13.6.4.3", wants: AuditFinding, closes: [4], drawn: ["decision-record.answer", "obligation.basis", "knowledge-article.owner", "knowledge-article.review_due"],
        only_when: "a law or rule is not met in full",
        basis: ["decision-record/how-long-we-keep-content"],
        saying: "for each law or rule not met, what it asks for and what was there instead",
        about: "Test value: the rule says customer details go after two years. Details from four years ago are still in the folder.",
      }),
      asks({
        from: "13.6.4.3", wants: CorrectiveAction, closes: [5], drawn: ["knowledge-sources.rules", "obligation.owner", "obligation.due_date"],
        only_when: "a gap was found that can be closed",
        basis: ["knowledge-sources/test-source-map", "obligation/test-keep-tax-records"],
        saying: "the one change that would close each gap, done by whoever looks after that content, and the day it is wanted by",
        about: "Test value: operations deletes the customer details older than two years by February 6.",
      }),
      asks({
        from: "13.6.4.3", wants: Risk, closes: [6], drawn: ["obligation.title", "obligation.authority", "decision-record.answer"], basis: ["obligation/test-keep-tax-records"],
        only_when: "a gap was found that cannot be closed",
        saying: "each gap that cannot be closed: why not, what could come of it, and what is done to live with it",
        about: "Test value: papers from the first year were lost and cannot be made again. The tax office may ask for them. We keep the bank's copies and say so if asked.",
      }),
    ],
    reads: [
      {
        record: Audit, for: "the check 13.6.4.4 planned: what it covers, what it checks against and who leads it", needed: true,
        missing: { wait: "The result would have nowhere to go, and a second audit would be made for it. It opens once 13.6.4.4 has planned one." },
        good: {
          id: "test-content-check-2025", title: "Test value: content check for 2025", kind: "internal", objective: "Is anything kept longer than we said?", scope: "Articles, customer details and tax papers. Drafts are left out",
          criteria: ["how-long-we-keep-content", "test-keep-tax-records"], auditor: "test-support", status: "active", period_start: "2025-01-01", period_end: "2025-12-31",
        },
        poor: { when: "it was called off", like: { status: "cancelled" }, then: { wait: "No result is put on a check nobody wants. It opens once the next one is planned." } },
        changed: { propose_again: "Content that has come into the check is looked at too, and the verdict is proposed again with it counted." },
        taken_back: { mark: "The verdict is marked, and the gaps stay open, because they are there whether or not anybody planned to look." },
      },
      {
        record: DecisionRecord, for: "the business's own rules on who sees content and how long it is kept, from 13.6.3.1 and 13.6.3.2", needed: true,
        missing: { wait: "Content cannot break a rule nobody has made. It opens once 13.6.3.1 or 13.6.3.2 has its answer." },
        good: keepingDecision,
        poor: { when: "the question is still open", like: { status: "open" }, then: { wait: "It opens once the founder has answered, because until then there is no rule to be held to." } },
        changed: { propose_again: "The next check holds content to the new rule. This verdict stays, because it was true under the rule of its day." },
        taken_back: { mark: "The verdict is marked, and each gap found under that rule alone need not be closed until a person says so." },
      },
      {
        record: KnowledgeArticle, for: "the content itself: its owner, and whether it is past the day it had to be read again", needed: true,
        missing: { wait: "There is nothing to hold to a rule yet. It opens once the first article is written." },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in",
          status: "approved", owner: "test-founder", review_due: "2026-06-30",
        },
        poor: { when: "every article is still a draft", like: { status: "draft" }, then: { wait: "Nobody relies on a draft yet. It opens once one article is in use." } },
        changed: { go_on: "The verdict speaks for the day of the check. An article changed since is seen at the next one." },
        taken_back: { mark: "If a gap was found in this article, the gap is marked, because there may be nothing left to put right." },
      },
      {
        record: Obligation, for: "the laws and contracts that say what must be done with content", needed: false,
        missing: { go_on: "The content is held to the business's own rules only, and the verdict says that no law was checked.", leaves: [] },
        good: taxDuty,
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is left off the list of what the content is held to.", leaves: [] } },
        changed: { mark: "The answer given for this law is marked, since content that met the old wording may not meet the new." },
        taken_back: { mark: "The answer for it is marked, and the verdict on the whole is counted again without it." },
      },
      {
        record: KnowledgeSources, for: "who looks after each kind of content, and so who closes a gap in it", needed: false,
        missing: { go_on: "Each gap goes to the founder to close, and the result says no keeper was on record.", leaves: [] },
        good: sourceMap,
        poor: { when: "it names no keeper", like: { rules: [] }, then: { go_on: "Each gap goes to the founder until a keeper is named.", leaves: [] } },
        changed: { mark: "A gap still open whose keeper has changed is marked, so it goes to the new one and is not lost between them." },
        taken_back: { mark: "Gaps given to a keeper named on it are marked, and the founder holds them meanwhile." },
      },
    ],
    tries: [],
    left: [],
  },
  "13.6.4.4": {
    leaves: "The next check of the content is planned: what it must find out, which content and months it covers, what it checks against and who leads it. How often it comes round is asked for when nothing says so yet.",
    writes: [
      asks({
        from: "13.6.4.4", wants: Audit, closes: [1, 2, 3, 4],
        drawn: ["decision-record.question", "decision-record.answer", "obligation.title", "obligation.basis", "knowledge-sources.rules", "audit.period_end", "audit.scope"],
        basis: ["decision-record/how-long-we-keep-content", "knowledge-sources/test-source-map", "audit/test-content-check-2024"],
        one: "one audit for each round. 13.6.4.3 puts its result on this same one",
        saying: "a check that has not started yet: the question it must answer, the kinds of content and the months in and out, the laws and rules it uses, and one person to lead it who does not look after that content, where there is one",
        about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers articles, customer details and tax papers from January to December 2025, and leaves out drafts. It uses our rule on keeping content and the tax act. Support leads it, because operations looks after the content.",
      }),
      asks({
        from: "13.6.4.4", wants: Control, closes: [7], drawn: ["audit.reported_on", "obligation.recurrence", "knowledge-sources.rules"],
        only_when: "no regular check of the content is on record, or a law now asks for one more often",
        basis: ["audit/test-content-check-2024", "obligation/test-keep-tax-records"],
        saying: "how often the content is checked, which is at least as often as the strictest law asks, and who makes sure the next one happens",
        about: "Test value: the content is checked once a year, in January. The test founder makes sure it is planned.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the rules the check will use, from 13.6.3.1 and 13.6.3.2", needed: true,
        missing: { wait: "A plan needs something to check against. It opens once the founder has said who may see content or how long it is kept." },
        good: keepingDecision,
        poor: { when: "the answer was put off", like: { status: "deferred" }, then: { wait: "Planning now would check against a rule that may turn out differently. It opens once the question is answered." } },
        changed: { propose_again: "A plan not started yet is drawn up again on the new rule. A check already under way finishes on the rule it began with." },
        taken_back: { mark: "The plan is marked. If this was its only rule, there is nothing left to check until another stands." },
      },
      {
        record: KnowledgeSources, for: "which kinds of content there are, and who looks after each", needed: false,
        missing: { go_on: "The plan covers the business's own folder as one kind, and says that content kept elsewhere is left out.", leaves: [] },
        good: sourceMap,
        poor: { when: "it lists no kind of content", like: { rules: [] }, then: { go_on: "The plan covers the whole folder, and naming a keeper for each kind is the first thing the check does.", leaves: [] } },
        changed: { propose_again: "A new kind of content is added to a plan that has not started. Otherwise it waits for the next round." },
        taken_back: { mark: "The part of the plan on content kept there is marked, since there may be nothing there to look at." },
      },
      {
        record: Obligation, for: "which laws the check must cover, and how often they ask for it", needed: false,
        missing: { go_on: "The check covers the business's own rules, comes round once a year, and the plan says no law was looked at.", leaves: [] },
        good: taxDuty,
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is not put on the plan and does not set how often the check comes round.", leaves: [] } },
        changed: { propose_again: "If the law now asks for a check sooner, the plan is proposed again with the earlier date." },
        taken_back: { propose_again: "The plan is proposed again without it, which may leave the check smaller or less often." },
      },
      {
        record: Audit, for: "the last check: where its months ended and what it left out", needed: false,
        missing: { go_on: "This is the first check. It covers everything kept so far, and says there is no earlier one to follow.", leaves: [] },
        good: {
          id: "test-content-check-2024", title: "Test value: content check for 2024", kind: "internal", objective: "Is anything kept longer than we said?", scope: "Articles only",
          status: "completed", period_start: "2024-01-01", period_end: "2024-12-31", reported_on: "2025-01-20",
        },
        poor: { when: "it was called off before it finished", like: { status: "cancelled" }, then: { go_on: "The new plan takes in the months the earlier one never covered.", leaves: [] } },
        changed: { go_on: "The plan only follows on from its last day. A new wording of its verdict does not move that." },
        taken_back: { mark: "The plan is marked, because the months that check covered may have to be looked at again." },
      },
    ],
    tries: [],
    left: [{ contents: [5, 6], why: "An audit has no field yet for the dates of each part of the work, or for who receives the result." }],
  },
  "13.6.4.5": {
    leaves: "Every article picked has been read against what is true now and carries that date, and each one that breaks a rule is asked to be put on file.",
    writes: [
      {
        record: KnowledgeArticle, act: "modify", one: "each article read in this check, which closes no content by itself, because the list and its gaps are worked out from the articles and only the date of reading is new",
        fields: { reviewed: { set: "the day this article was read against what is true now" } },
        example: { reviewed: "2026-01-19" },
        closes: [],
      },
      asks({
        from: "13.6.4.5", wants: AuditFinding, closes: [6],
        only_when: "an article breaks a rule",
        drawn: ["knowledge-article.title", "knowledge-article.resolution", "knowledge-article.owner", "knowledge-article.review_due", "knowledge-article.retain_until", "decision-record.answer"],
        basis: ["knowledge-article/test-how-to-return-an-order", "decision-record/how-long-we-keep-content"],
        saying: "one article and the one rule it breaks: what the rule asks, what the article says or lacks, and how serious that is",
        about: "Test value: the article on returning an order says 30 days, and we now give 14. Customers read it, so this is serious.",
      }),
    ],
    reads: [
      {
        record: KnowledgeArticle, for: "each piece to read, with its owner, its search words and the days set for it", needed: true,
        missing: { wait: "There is no piece to read. It opens once the first article is in use." },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in within 30 days",
          status: "approved", owner: "test-founder", keywords: ["return", "refund"], review_due: "2026-06-30",
        },
        poor: { when: "it is retired", like: { status: "retired" }, then: { wait: "A retired article is not read again. It opens for the ones still in use." } },
        changed: { propose_again: "An article reworded after it was read is read again, because the date on it stands for the old words." },
        taken_back: { mark: "What was found in it is marked, since nobody will read that article any more." },
      },
      {
        record: DecisionRecord, for: "how long an article is kept and who may read it, from 13.6.3.1 and 13.6.3.2", needed: true,
        missing: { wait: "Without a rule, a reader can only give an opinion. It opens once 13.6.3.1 or 13.6.3.2 is settled." },
        good: keepingDecision,
        poor: { when: "it was withdrawn", like: { status: "withdrawn" }, then: { wait: "It opens once another answer takes its place." } },
        changed: { propose_again: "Articles are compared with the new rule. They need not be read word for word again, unless what they say is also in doubt." },
        taken_back: { mark: "Each breach of that rule is marked. The dates of reading stay, because the articles were read all the same." },
      },
      {
        record: KnowledgeSources, for: "who to ask whether an article is still true, when the article names no owner", needed: false,
        missing: { go_on: "An article with no owner is taken to the founder, and having no owner is itself noted.", leaves: [] },
        good: sourceMap,
        poor: { when: "it names nobody for articles", like: { rules: [] }, then: { go_on: "The founder is asked about each article that names no owner.", leaves: [] } },
        changed: { go_on: "The articles read are not affected. The next question about one goes to the new keeper." },
        taken_back: { go_on: "What was read was still read. The founder answers questions about it until a keeper is named." },
      },
      {
        record: Connection, for: "whether content kept in an outside tool can be reached and read", needed: false,
        missing: { go_on: "Only what is in the business's own folder is read, and the result says that nothing kept elsewhere was.", leaves: [] },
        good: {
          id: "test-document-store", title: "Test document store", cluster: "test-documents", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [],
          idempotency: { key: "Test value", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test value" } },
          exit: { deletion: "Test value", export: "Test value", disconnect: "Test value" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "the tool cannot be reached", like: { status: "failing" }, then: { go_on: "The pieces in it are listed as not read, never as sound, and wait for the next check.", leaves: [] } },
        changed: { go_on: "A new way in does not alter what was read. Pieces that could not be opened before are read next time." },
        taken_back: { mark: "The pieces read through it are marked, because someone has to say where they live now." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 4], why: "Both are worked out from the articles whenever they are shown: the list with its dates, and which details each article lacks." },
      { contents: [2], why: "Who a piece was made for waits for a type called content-version, which does not exist yet. How often an article is used is already counted on it." },
      { contents: [3, 5, 7], why: "The judgment on each piece, what to do with it and who read it wait for a type called content-review, which does not exist yet." },
    ],
  },
  "13.6.4.6": {
    leaves: "Each breach still open has a plan that says why it happened, what puts it right, who does it by when, and who will check it worked, and the harm it did is asked for where the file does not say.",
    writes: [
      asks({
        from: "13.6.4.6", wants: CorrectiveAction, closes: [2, 4, 6, 7],
        drawn: ["audit-finding.condition", "audit-finding.cause", "audit-finding.grade", "corrective-action.steps", "corrective-action.target_date", "knowledge-sources.rules"],
        basis: ["audit-finding/test-old-return-article"],
        one: "one request for each breach still open: a first plan, or what the running plan is late with or does not say",
        saying: "for one breach: what let it happen, the steps with one name and one day each, what will show that each step was done, and somebody else to look afterwards whether it worked",
        about: "Test value: the plan for the return article does not say why it happened or who looks afterwards. Nobody told support when the return period changed. Operations rewrites the article by March 9, and the new wording shows it was done. The test founder looks again on April 1.",
      }),
      asks({
        from: "13.6.4.6", wants: AuditFinding, closes: [1, 3], drawn: ["audit-finding.condition", "audit-finding.criterion", "audit-finding.owner"],
        only_when: "the breach on file does not name the rule it breaks or whom it harmed",
        basis: ["audit-finding/test-old-return-article"],
        saying: "what is still missing from a breach on file: the rule it breaks, if none is named, and whom it harmed or could harm",
        about: "Test value: the file says which rule the old return article breaks, that articles are true today, and not whom it harmed. Two customers sent goods back too late because of it and were refused.",
      }),
    ],
    reads: [
      {
        record: AuditFinding, for: "each breach found in the content, and whether it is still open", needed: true,
        missing: { wait: "No breach is on file, so there is nothing to follow up. It opens when a check of the content finds one." },
        good: {
          id: "test-old-return-article", title: "Test value: the return article is out of date", status: "open", criterion: "Articles are true today", condition: "It says 30 days and we give 14",
          cause: "Nobody told support when the period changed", grade: "minor-nonconformity", owner: "test-operations",
        },
        poor: { when: "it is already closed", like: { status: "closed" }, then: { wait: "It is over. This opens again for the next breach that is still open." } },
        changed: { propose_again: "If the breach turns out bigger or has another cause, the plan is proposed again. Steps already done stay done." },
        taken_back: { mark: "The plan is marked, and no further step of it starts until a person has looked." },
      },
      {
        record: CorrectiveAction, for: "whether a plan for this breach is already running, and which of its steps are late", needed: false,
        missing: { go_on: "The breach has no plan yet, so a first one is asked for.", leaves: [] },
        good: {
          id: "test-rewrite-return-article", title: "Test value: rewrite the return article", status: "active", trigger: "audit-finding", finding: "test-old-return-article", owner: "test-operations", target_date: "2026-03-09",
          steps: [{ id: "test-rewrite", step: "Rewrite the article", owner: "test-operations", due: "2026-03-09" }],
        },
        poor: { when: "the plan was dropped while the breach is still open", like: { status: "cancelled" }, then: { go_on: "A new plan is asked for, and it says what stopped the first one.", leaves: [] } },
        changed: { go_on: "This is what it watches for. A step done or a day moved changes which breaches count as late, and nothing is asked twice." },
        taken_back: { propose_again: "The breach has no plan again, so a new one is proposed." },
      },
      {
        record: KnowledgeSources, for: "who looks after that content, when the breach names no owner", needed: false,
        missing: { go_on: "The founder carries the plan, and the result says that no keeper was on record.", leaves: [] },
        good: sourceMap,
        poor: { when: "it names no keeper for that content", like: { rules: [] }, then: { go_on: "The founder carries the plan until a keeper is named.", leaves: [] } },
        changed: { mark: "Steps not yet done are marked when their keeper has changed, so the new one can agree to them or not." },
        taken_back: { mark: "Steps given to someone because of it are marked, and the founder holds them meanwhile." },
      },
    ],
    tries: [],
    left: [
      { contents: [5], why: "A plan's steps have no field yet that tells the repair from what stops it coming back." },
      { contents: [8], why: "What is open or late is worked out from each plan's status, its date and its steps whenever it is shown." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
