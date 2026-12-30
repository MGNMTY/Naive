// What the silent activities of 13.6.4 "Manage content infrastructure" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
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
/** The other rule content is held to. 13.6.3.1 writes it, and its id is always this one. */
const accessDecision = {
  id: "who-may-reach-our-content", question: "Who may see and who may change each kind of content?",
  answer: "Test value: each role sees only what its own work needs", decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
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
        from: "13.6.4.3", wants: Audit, subject: "result-of-content-check", of: { field: "audit.id", id: "test-content-check-2025" }, closes: [1, 2, 7],
        drawn: ["audit.scope", "audit.criteria", "audit.auditor", "decision-record.answer", "obligation.title", "obligation.basis", "obligation.status", "knowledge-article.review_due", "knowledge-article.retain_until"],
        basis: ["audit/test-content-check-2025", "decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"],
        one: "one request to finish the audit that 13.6.4.4 planned. No second audit is asked for",
        saying: "the result to put on the planned audit: what content was looked at, by whom and when, each law and rule it was held to, how many of them were met, and whether the whole is good enough",
        about: "Test value: finish the content check for 2025. Support looked at both articles and at the tax duty, against our own rule on how long content is kept, the day each article must be read again, and one law. The law is met and no article is kept past its day. One article is late to be read again, so the whole falls short until it is read.",
      }),
      asks({
        from: "13.6.4.3", wants: ControlTest, subject: "content-check", of: { field: "audit.id", id: "test-content-check-2025" }, closes: [3], drawn: ["decision-record.answer", "obligation.title", "obligation.status", "knowledge-article.review_due", "knowledge-article.retain_until"],
        basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"],
        saying: "for each law or rule, how many pieces were looked at, how many failed, and whether it is met, met in part or not met",
        about: "Test value: articles are read again by their day. Two looked at, one late, met in part. No article is kept past its day. Two looked at, none kept too long, met. Tax records are kept for seven years. One law looked at, met.",
      }),
      asks({
        from: "13.6.4.3", wants: AuditFinding, subject: "content-check", of: { field: "audit.id", id: "test-content-check-2025" }, closes: [4], drawn: ["knowledge-article.title", "knowledge-article.review_due", "knowledge-article.retain_until", "obligation.title", "obligation.status"],
        only_when: "an article in use is past the day it had to be read again or the day it may be deleted from, or a law that applies was missed", due: { in_order: true, by: "rule" },
        basis: ["knowledge-article/test-how-to-return-an-order"],
        saying: "for each law or rule not met, what it asks for and what was there instead",
        about: "Test value: an article must be read again by the day set for it. The one on returning an order was due on December 1 and was not read again.",
      }),
      asks({
        from: "13.6.4.3", wants: CorrectiveAction, subject: "content-check", of: { field: "audit.id", id: "test-content-check-2025" }, closes: [5], drawn: ["knowledge-article.title", "knowledge-article.review_due", "knowledge-article.retain_until", "knowledge-sources.rules", "obligation.title", "obligation.owner"],
        only_when: "an article in use is past the day it had to be read again or the day it may be deleted from, or a law that applies was missed and the miss can still be cured", due: { in_order: true, by: "rule" },
        basis: ["knowledge-article/test-how-to-return-an-order", "knowledge-sources/sources"],
        saying: "the one change that would close each gap, done by whoever looks after that content or answers for that law, and the day it is wanted by",
        about: "Test value: operations, who looks after articles, reads the one on returning an order again by January 16.",
      }),
      asks({
        from: "13.6.4.3", wants: Risk, subject: "content-check", of: { field: "audit.id", id: "test-content-check-2025" }, closes: [6], drawn: ["obligation.title", "obligation.authority", "obligation.cure"], basis: ["obligation/test-keep-tax-records"],
        only_when: "a law that applies was missed and the miss cannot be cured", due: { in_order: false, by: "rule" },
        saying: "each gap that cannot be closed: why not, what could come of it, and what is done to live with it",
        about: "Test value: tax records had to be kept for seven years and were not, and that cannot be put right. The test tax office may ask for them. We say what is missing if asked, and keep every record from now on.",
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
        record: KnowledgeArticle, for: "the content itself: whether it is past the day it had to be read again, or the day it may be deleted from", needed: true,
        missing: { wait: "There is nothing to hold to a rule yet. It opens once the first article is written." },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in",
          status: "approved", owner: "test-founder", review_due: "2025-12-01",
        },
        also: [{ id: "test-how-to-pay", title: "Test value: how do I pay?", issue: "A customer wants to pay an invoice", resolution: "Use the link on the invoice", status: "approved", owner: "test-founder", review_due: "2026-06-30" }],
        poor: { when: "every article is still a draft", like: { status: "draft" }, then: { wait: "Nobody relies on a draft yet. It opens once one article is in use." } },
        changed: { go_on: "The verdict speaks for the day of the check. An article changed since is seen at the next one." },
        taken_back: { mark: "If a gap was found in this article, the gap is marked, because there may be nothing left to put right." },
      },
      {
        record: Obligation, for: "the laws and contracts that say what must be done with content", needed: false,
        missing: { go_on: "The content is held to the business's own rules only, and the verdict says that no law was checked.", leaves: [
          { write: 0, is: { about: "Test value: finish the content check for 2025. Support looked at both articles, against our own rule on how long content is kept and the day each article must be read again. No law was checked. No article is kept past its day. One article is late to be read again, so the whole falls short until it is read.", basis: ["audit/test-content-check-2025", "decision-record/how-long-we-keep-content", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"] } },
          { write: 1, is: { about: "Test value: articles are read again by their day. Two looked at, one late, met in part. No article is kept past its day. Two looked at, none kept too long, met. No law was checked.", basis: ["decision-record/how-long-we-keep-content", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"] } },
        ] },
        good: taxDuty,
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is left off the list of what the content is held to, and the verdict says that no law applies.", leaves: [
          { write: 0, is: { about: "Test value: finish the content check for 2025. Support looked at both articles, against our own rule on how long content is kept and the day each article must be read again. No law on record applies. No article is kept past its day. One article is late to be read again, so the whole falls short until it is read.", basis: ["audit/test-content-check-2025", "decision-record/how-long-we-keep-content", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"] } },
          { write: 1, is: { about: "Test value: articles are read again by their day. Two looked at, one late, met in part. No article is kept past its day. Two looked at, none kept too long, met. No law on record applies.", basis: ["decision-record/how-long-we-keep-content", "knowledge-article/test-how-to-return-an-order", "knowledge-article/test-how-to-pay"] } },
        ] } },
        changed: { mark: "The answer given for this law is marked, since content that met the old wording may not meet the new." },
        taken_back: { mark: "The answer for it is marked, and the verdict on the whole is counted again without it." },
      },
      {
        record: KnowledgeSources, for: "who looks after each kind of content, and so who closes a gap in it", needed: false,
        missing: { go_on: "Each gap goes to the founder to close, and the request says no keeper was on record.", leaves: [{ write: 3, is: { about: "Test value: the founder reads the article on returning an order again by January 16. No keeper of articles is on record.", basis: ["knowledge-article/test-how-to-return-an-order"] } }] },
        good: sourceMap,
        poor: { when: "it names no keeper", like: { rules: [] }, then: { go_on: "Each gap goes to the founder until a keeper is named.", leaves: [{ write: 3, is: { about: "Test value: the founder reads the article on returning an order again by January 16. It stays with the founder until a keeper of articles is named.", basis: ["knowledge-article/test-how-to-return-an-order"] } }] } },
        changed: { mark: "A gap still open whose keeper has changed is marked, so it goes to the new one and is not lost between them." },
        taken_back: { mark: "Gaps given to a keeper named on it are marked, and the founder holds them meanwhile." },
      },
    ],
    tries: [
      {
        when: "every article has been read by its day", reads: { "knowledge-article": { review_due: "2026-06-01" } },
        leaves: [
          { write: 0, is: { about: "Test value: finish the content check for 2025. Support looked at both articles and at the tax duty, against our own rule on how long content is kept, the day each article must be read again, and one law. All of it is met, so the whole is good enough." } },
          { write: 1, is: { about: "Test value: articles are read again by their day. Two looked at, none late, met. No article is kept past its day. Two looked at, none kept too long, met. Tax records are kept for seven years. One law looked at, met." } },
          { write: 2, not_written: true }, { write: 3, not_written: true },
        ],
      },
      {
        when: "the law was missed and that cannot be cured", reads: { obligation: { status: "missed", cure: "not-curable" } },
        leaves: [
          { write: 0, is: { about: "Test value: finish the content check for 2025. Support looked at both articles and at the tax duty, against our own rule on how long content is kept, the day each article must be read again, and one law. No article is kept past its day. One article is late to be read again and the law was missed, so the whole falls short." } },
          { write: 1, is: { about: "Test value: articles are read again by their day. Two looked at, one late, met in part. No article is kept past its day. Two looked at, none kept too long, met. Tax records are kept for seven years. One law looked at, not met." } },
          { write: 2, is: { about: "Test value: an article must be read again by the day set for it. The one on returning an order was due on December 1 and was not read again. The law asks for tax records to be kept for seven years, and they were not.", basis: ["knowledge-article/test-how-to-return-an-order", "obligation/test-keep-tax-records"] } },
          { write: 4, is: {} },
        ],
      },
      {
        when: "every article has been read by its day, and the law was missed and that can still be cured", reads: { "knowledge-article": { review_due: "2026-06-01" }, obligation: { status: "missed", cure: "curable" } },
        leaves: [
          { write: 0, is: { about: "Test value: finish the content check for 2025. Support looked at both articles and at the tax duty, against our own rule on how long content is kept, the day each article must be read again, and one law. Both rules are met. The law was missed, so the whole falls short until that is put right." } },
          { write: 1, is: { about: "Test value: articles are read again by their day. Two looked at, none late, met. No article is kept past its day. Two looked at, none kept too long, met. Tax records are kept for seven years. One law looked at, not met." } },
          { write: 2, is: { about: "Test value: the law asks for tax records to be kept for seven years, and they were not.", basis: ["obligation/test-keep-tax-records"] } },
          { write: 3, is: { about: "Test value: the founder, who answers for this law, finds the missing tax records and puts them on file by January 16.", basis: ["obligation/test-keep-tax-records"] } },
        ],
      },
      {
        when: "another audit, article and law are read, the article may be deleted by now, and the law was missed for good",
        reads: {
          audit: { id: "test-second-content-check" }, obligation: { id: "test-second-tax-duty", status: "missed", cure: "not-curable" },
          "knowledge-article": { id: "test-old-return-article", review_due: "2026-06-01", retain_until: { rule: "how-long-we-keep-content", on: "2025-12-31" } },
        },
        leaves: [
          { write: 0, is: {
            about: "Test value: finish the content check for 2025. Support looked at both articles and at the tax duty, against our own rule on how long content is kept, the day each article must be read again, and one law. Every article was read by its day. One is kept past its day and the law was missed, so the whole falls short.",
            id: "wants-audit--audit--result-of-content-check-test-second-content-check", basis: ["audit/test-second-content-check", "decision-record/how-long-we-keep-content", "obligation/test-second-tax-duty", "knowledge-article/test-old-return-article", "knowledge-article/test-how-to-pay"],
          } },
          { write: 1, is: {
            about: "Test value: articles are read again by their day. Two looked at, none late, met. No article is kept past its day. Two looked at, one kept too long, met in part. Tax records are kept for seven years. One law looked at, not met.",
            id: "wants-control-test--control-test--content-check-test-second-content-check", basis: ["decision-record/how-long-we-keep-content", "obligation/test-second-tax-duty", "knowledge-article/test-old-return-article", "knowledge-article/test-how-to-pay"],
          } },
          { write: 2, is: {
            about: "Test value: content is deleted once its time is up. The article on returning an order could go from December 31 and is still in use. The law asks for tax records to be kept for seven years, and they were not.",
            id: "wants-audit-finding--audit-finding--content-check-test-second-content-check", basis: ["knowledge-article/test-old-return-article", "obligation/test-second-tax-duty"],
          } },
          { write: 3, is: { about: "Test value: operations, who looks after articles, deletes the one on returning an order by January 16.", id: "wants-corrective-action--corrective-action--content-check-test-second-content-check", basis: ["knowledge-article/test-old-return-article", "knowledge-sources/sources"] } },
          { write: 4, is: { id: "wants-risk--risk--content-check-test-second-content-check", basis: ["obligation/test-second-tax-duty"] } },
        ],
      },
    ],
    left: [],
  },
  "13.6.4.4": {
    leaves: "The next check of the content is planned: what it must find out, which content and months it covers, what it checks against and who leads it. How often it comes round is asked for when none was finished before, or a law comes round more often.",
    writes: [
      asks({
        from: "13.6.4.4", wants: Audit, subject: "next-content-check", of: { field: "audit.id", id: "test-content-check-2024" }, closes: [1, 2, 3, 4],
        drawn: ["decision-record.question", "decision-record.answer", "decision-record.decided_by", "obligation.title", "obligation.basis", "knowledge-sources.rules", "audit.period_end", "audit.scope"],
        basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-sources/sources", "audit/test-content-check-2024"],
        one: "one audit for each round. 13.6.4.3 puts its result on this same one",
        saying: "a check that has not started yet: the question it must answer, the kinds of content and the months in and out, the laws and rules it uses, and one person to lead it who does not look after that content, where there is one",
        about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers articles and tax papers from January to December 2025, because the last check ended in December 2024 and looked at articles only. It leaves out drafts. It uses our rule on keeping content and the test tax act. The test founder leads it, because operations looks after the articles.",
      }),
      asks({
        from: "13.6.4.4", wants: Control, subject: "how-often-content-is-checked", closes: [7], drawn: ["audit.status", "obligation.title", "obligation.recurrence", "knowledge-sources.rules"],
        only_when: "no earlier check of the content was finished, or a law that applies comes round more often than once a year", due: { in_order: false, by: "rule" },
        basis: ["obligation/test-keep-tax-records", "knowledge-sources/sources"],
        saying: "how often the content is checked, which is at least as often as the strictest law asks, and who makes sure the next one happens",
        about: "Test value: no check was made before. The content is checked once a year, in January, which is as often as the tax duty comes round. Operations, who looks after the articles, makes sure it is planned.",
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
        missing: { go_on: "The plan covers the business's own folder as one kind, and says that content kept elsewhere is left out.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers the whole folder of the business as one kind, tax papers included, from January to December 2025, because the last check ended in December 2024 and looked at articles only. Content kept elsewhere is left out. It leaves out drafts. It uses our rule on keeping content and the test tax act. The test founder leads it.", basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "audit/test-content-check-2024"] } }] },
        good: sourceMap,
        poor: { when: "it lists no kind of content", like: { rules: [] }, then: { go_on: "The plan covers the whole folder, and naming a keeper for each kind is the first thing the check does.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers the whole folder of the business as one kind, tax papers included, from January to December 2025, because the last check ended in December 2024 and looked at articles only. The first thing it does is name a keeper for each kind. It leaves out drafts. It uses our rule on keeping content and the test tax act. The test founder leads it.", basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "audit/test-content-check-2024"] } }] } },
        changed: { propose_again: "A new kind of content is added to a plan that has not started. Otherwise it waits for the next round." },
        taken_back: { mark: "The part of the plan on content kept there is marked, since there may be nothing there to look at." },
      },
      {
        record: Obligation, for: "which laws the check must cover, and how often they ask for it", needed: false,
        missing: { go_on: "The check covers the business's own rules, comes round once a year as before, and the plan says no law was looked at.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers articles from January to December 2025, because the last check ended in December 2024. It leaves out drafts. It uses our rule on keeping content. No law was looked at. The test founder leads it, because operations looks after the articles.", basis: ["decision-record/how-long-we-keep-content", "knowledge-sources/sources", "audit/test-content-check-2024"] } }] },
        good: taxDuty,
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "It is not put on the plan and does not set how often the check comes round.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers articles from January to December 2025, because the last check ended in December 2024. It leaves out drafts. It uses our rule on keeping content. The test founder leads it, because operations looks after the articles.", basis: ["decision-record/how-long-we-keep-content", "knowledge-sources/sources", "audit/test-content-check-2024"] } }] } },
        changed: { propose_again: "If the law now asks for a check sooner, the plan is proposed again with the earlier date." },
        taken_back: { propose_again: "The plan is proposed again without it, which may leave the check smaller or less often." },
      },
      {
        record: Audit, for: "the last check: where its months ended and what it left out", needed: false,
        missing: { go_on: "This is the first check. It covers everything kept so far, and says there is no earlier one to follow. How often it comes round is asked for.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It is the first check, so it covers all articles and tax papers kept up to December 2025, and follows on from none. It leaves out drafts. It uses our rule on keeping content and the test tax act. The test founder leads it, because operations looks after the articles.", id: "wants-audit--audit--next-content-check", basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-sources/sources"] } }, { write: 1, is: {} }] },
        good: {
          id: "test-content-check-2024", title: "Test value: content check for 2024", kind: "internal", objective: "Is anything kept longer than we said?", scope: "Articles only", criteria: ["how-long-we-keep-content"],
          status: "completed", period_start: "2024-01-01", period_end: "2024-12-31", reported_on: "2025-01-20",
        },
        poor: { when: "it was called off before it finished", like: { status: "cancelled" }, then: { go_on: "The new plan takes in the months the earlier one never covered, and how often the check comes round is asked for.", leaves: [{ write: 0, is: { about: "Test value: the content check for 2025. Is anything kept longer than we said? It covers articles and tax papers from January 2024 to December 2025, because the check for 2024 was called off. It leaves out drafts. It uses our rule on keeping content and the test tax act. The test founder leads it, because operations looks after the articles.", basis: ["decision-record/how-long-we-keep-content", "obligation/test-keep-tax-records", "knowledge-sources/sources", "audit/test-content-check-2024"] } }, { write: 1, is: { about: "Test value: the last check was called off. The content is checked once a year, in January, which is as often as the tax duty comes round. Operations, who looks after the articles, makes sure it is planned.", basis: ["audit/test-content-check-2024", "obligation/test-keep-tax-records", "knowledge-sources/sources"] } }] } },
        changed: { go_on: "The plan only follows on from its last day. A new wording of its verdict does not move that." },
        taken_back: { mark: "The plan is marked, because the months that check covered may have to be looked at again." },
      },
    ],
    tries: [
      {
        when: "the law comes round four times a year", reads: { obligation: { recurrence: "quarterly" } },
        leaves: [{ write: 1, is: { about: "Test value: the content is checked every three months, because the tax duty comes round that often. Operations, who looks after the articles, makes sure it is planned." } }],
      },
      {
        when: "another rule, law and last check are read", reads: { "decision-record": accessDecision, obligation: { id: "test-second-tax-duty" }, audit: { id: "test-first-content-check" } },
        leaves: [{ write: 0, is: { id: "wants-audit--audit--next-content-check-test-first-content-check", about: "Test value: the content check for 2025. Can anyone open what their work does not need? It covers articles and tax papers from January to December 2025, because the last check ended in December 2024 and looked at articles only. It leaves out drafts. It uses our rule on who sees content and the test tax act. The test founder leads it, because operations looks after the articles.", basis: ["decision-record/who-may-reach-our-content", "obligation/test-second-tax-duty", "knowledge-sources/sources", "audit/test-first-content-check"] } }],
      },
    ],
    left: [{ contents: [5, 6], why: "An audit has no field yet for the dates of each part of the work, or for who receives the result." }],
  },
  "13.6.4.5": {
    leaves: "Every article in use has been read against what is true now, one review of each says what was checked and what to do with it, and the article carries that date. Then each one that names no owner, or is kept longer than the rule allows, is asked to be put on file.",
    writes: [
      {
        record: KnowledgeArticle, act: "modify", one: "each article in use, which closes no content by itself, because the review below holds what was found and only the date of reading is new here",
        fields: { reviewed: { set: "the day of this check, on which the article was read against what is true now" } },
        example: { reviewed: "2026-01-02" },
        closes: [],
      },
      asks({
        from: "13.6.4.5", wants: AuditFinding, subject: "article-that-breaks-a-rule", of: { field: "knowledge-article.id", id: "test-how-to-return-an-order" }, closes: [6],
        only_when: "the article names no owner, or the day it may be deleted from has passed", due: { in_order: true, by: "rule" },
        drawn: ["knowledge-article.title", "knowledge-article.owner", "knowledge-article.retain_until", "knowledge-sources.rules", "decision-record.answer"],
        basis: ["knowledge-article/test-how-to-return-an-order", "knowledge-sources/sources"],
        saying: "one article and the one rule it breaks: what the rule asks, what the article lacks, how serious that is, and who is asked about it when it names no owner",
        about: "Test value: each article names the person who looks after it. The one on returning an order names nobody. Operations, who looks after articles, is asked who that is. Customers can still use it, so this is minor.",
      }),
      {
        record: ContentReview, act: "create", one: "one review for each article read",
        fields: {
          id: { set: "content-check, then the id of the article and the day of this check" }, article: { copied: "knowledge-article.id" }, reviewed_on: { set: "the day of this check" },
          reviewer: { set: "the agent of this function" }, read_as: { set: "program" },
          checks: { written: ["knowledge-article.title", "knowledge-article.issue", "knowledge-article.resolution", "decision-record.answer"], saying: "whether it is current, whole, plain, easy to find and not a copy of another article, and what was seen. What the records cannot settle is marked as not checked" },
          advice: { written: ["knowledge-article.issue", "knowledge-article.resolution"], saying: "use, change, merge or retire, which a person then decides on" },
          reason: { written: ["knowledge-article.issue", "knowledge-article.resolution"], saying: "why" },
        },
        example: {
          id: "content-check-test-how-to-return-an-order-2026-01-02", article: "test-how-to-return-an-order", reviewed_on: "2026-01-02", reviewer: "capabilities-agent", read_as: "program",
          checks: [{ what: "plain", result: "pass", found: "Test value: two short steps in order" }, { what: "true", result: "not-checked", found: "Test value: nothing on record says how long a customer has to return an order" }],
          advice: "use", reason: "Test value: it answers the question in two steps",
        },
        closes: [3, 5, 7],
      },
    ],
    reads: [
      {
        record: KnowledgeArticle, for: "each piece to read, with its owner, its search words and the days set for it", needed: true,
        missing: { wait: "There is no piece to read. It opens once the first article is in use." },
        good: {
          id: "test-how-to-return-an-order", title: "Test value: how do I return an order?", issue: "A customer wants to send something back", resolution: "Print the label and hand it in within 30 days",
          status: "approved", keywords: ["return", "refund"], review_due: "2026-06-30",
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
        missing: { go_on: "An article with no owner is taken to the founder, and the request says that no keeper is on record.", leaves: [{ write: 1, is: { about: "Test value: each article names the person who looks after it. The one on returning an order names nobody. The founder is asked who that is. No keeper of articles is on record. Customers can still use it, so this is minor.", basis: ["knowledge-article/test-how-to-return-an-order"] } }] },
        good: sourceMap,
        poor: { when: "it names nobody for articles", like: { rules: [] }, then: { go_on: "The founder is asked about each article that names no owner.", leaves: [{ write: 1, is: { about: "Test value: each article names the person who looks after it. The one on returning an order names nobody. The founder is asked who that is. No keeper of articles is named yet. Customers can still use it, so this is minor.", basis: ["knowledge-article/test-how-to-return-an-order"] } }] } },
        changed: { go_on: "The articles read are not affected. The next question about one goes to the new keeper." },
        taken_back: { go_on: "What was read was still read. The founder answers questions about it until a keeper is named." },
      },
      {
        record: Connection, for: "whether content kept in an outside tool can be reached and read", needed: false,
        missing: { go_on: "Only what is in the business's own folder is read. An article kept elsewhere keeps the date it was last read, so it still shows as not read in this check.", leaves: [] },
        good: {
          id: "test-document-store", title: "Test document store", cluster: "test-documents", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [],
          idempotency: { key: "Test value", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "Test value" } },
          exit: { deletion: "Test value", export: "Test value", disconnect: "Test value" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "the tool cannot be reached", like: { status: "failing" }, then: { go_on: "The articles in it keep the date they were last read, so they show as not read and never as sound, and wait for the next check. The article in the business's own folder is read all the same.", leaves: [] } },
        changed: { go_on: "A new way in does not alter what was read. Pieces that could not be opened before are read next time." },
        taken_back: { mark: "The pieces read through it are marked, because someone has to say where they live now." },
      },
    ],
    tries: [
      {
        when: "the article names its owner", reads: { "knowledge-article": { owner: "test-founder" } },
        leaves: [{ write: 1, not_written: true }],
      },
      {
        when: "another article names its owner and may be deleted by now",
        reads: { "knowledge-article": { id: "test-old-return-article", owner: "test-founder", retain_until: { rule: "how-long-we-keep-content", on: "2025-12-31" } } },
        leaves: [{ write: 2, is: { id: "content-check-test-old-return-article-2026-01-02", article: "test-old-return-article" } }, { write: 1, is: {
          id: "wants-audit-finding--audit-finding--article-that-breaks-a-rule-test-old-return-article",
          about: "Test value: content that no law asks for is deleted after two years. The article on returning an order could go from December 31 and is still in use. It is out in the open, so this is serious.",
          basis: ["knowledge-article/test-old-return-article", "decision-record/how-long-we-keep-content"],
        } }],
      },
    ],
    left: [
      { contents: [1, 4], why: "Both are worked out from the articles whenever they are shown: the list with its dates, and which details each article lacks." },
      { contents: [2], why: "Whoever writes an article says on it who it is for, and how often it is used is counted there too. The review reads the article and changes neither." },
    ],
  },
  "13.6.4.6": {
    leaves: "Each breach still open has a plan that says why it happened, what puts it right, who does it by when, and who will check it worked, and the harm it did is asked for where the file does not say.",
    writes: [
      asks({
        from: "13.6.4.6", wants: CorrectiveAction, subject: "content-that-breaks-a-rule", of: { field: "audit-finding.id", id: "test-old-return-article" }, closes: [2, 4, 6, 7],
        drawn: ["audit-finding.condition", "audit-finding.cause", "audit-finding.grade", "corrective-action.steps", "corrective-action.target_date", "knowledge-sources.rules"],
        basis: ["audit-finding/test-old-return-article", "corrective-action/test-rewrite-return-article", "knowledge-sources/sources"],
        one: "one request for each breach still open: a first plan, or what the running plan is late with or does not say. A plan that is on time and says everything is left alone",
        saying: "for one breach: who answers for it, what let it happen, the steps with one name and one day each, what will show that each step was done, and somebody else to look afterwards whether it worked",
        about: "Test value: operations, who looks after articles, answers for this breach. The running plan does not say why it happened or who looks afterwards. The return article is wrong because nobody told support when the return period changed. Operations rewrites it by March 9, and the new wording shows it was done. The test founder looks again on April 1.",
      }),
      asks({
        from: "13.6.4.6", wants: AuditFinding, subject: "what-the-file-does-not-say", of: { field: "audit-finding.id", id: "test-old-return-article" }, closes: [1, 3], drawn: ["audit-finding.condition", "audit-finding.criterion", "audit-finding.effect"],
        only_when: "the breach on file names no rule it breaks, or does not say what it harmed", due: { in_order: true, by: "rule" },
        basis: ["audit-finding/test-old-return-article"],
        saying: "what is still missing from a breach on file: the rule it breaks, if none is named, and whom it harmed or could harm",
        about: "Test value: the file says which rule the old return article breaks, that articles are true today, and not whom it harmed. Find out which customers sent goods back after 14 days because of it and were refused.",
      }),
    ],
    reads: [
      {
        record: AuditFinding, for: "each breach found in the content, and whether it is still open", needed: true,
        missing: { wait: "No breach is on file, so there is nothing to follow up. It opens when a check of the content finds one." },
        good: {
          id: "test-old-return-article", title: "Test value: the return article is out of date", status: "open", criterion: "Articles are true today", condition: "It says 30 days and we give 14",
          cause: "Nobody told support when the period changed", grade: "minor-nonconformity", audit: "test-content-check-2025",
        },
        poor: { when: "it is already closed", like: { status: "closed" }, then: { wait: "It is over. This opens again for the next breach that is still open." } },
        changed: { propose_again: "If the breach turns out bigger or has another cause, the plan is proposed again. Steps already done stay done." },
        taken_back: { mark: "The plan is marked, and no further step of it starts until a person has looked." },
      },
      {
        record: Audit, for: "whether the check a breach came from was one of content, so a breach in the accounts is not followed up here", needed: false,
        missing: { go_on: "Nothing says that the breach came from anywhere else, so it is followed up.", leaves: [] },
        good: {
          id: "test-content-check-2025", title: "Test value: content check for 2025", kind: "internal", objective: "Is anything kept longer than we said?", scope: "Articles, customer details and tax papers. Drafts are left out",
          criteria: ["how-long-we-keep-content", "test-keep-tax-records"],
        },
        poor: { when: "it was a check of something else than content", like: { criteria: ["test-keep-tax-records"] }, then: { wait: "Whoever answers for that work follows the breach up. It opens for the next breach in the content." } },
        changed: { go_on: "A breach is followed up until it is closed, whatever becomes of the check that found it." },
        taken_back: { go_on: "The breach is there whether or not the check stands." },
      },
      {
        record: CorrectiveAction, for: "whether a plan for this breach is already running, and which of its steps are late", needed: false,
        missing: { go_on: "The breach has no plan yet, so a first one is asked for.", leaves: [{ write: 0, is: { about: "Test value: operations, who looks after articles, answers for this breach. It has no plan yet, so this is the first. The return article is wrong because nobody told support when the return period changed. Operations rewrites it by January 16, and the new wording shows it was done. The test founder looks again on February 16.", basis: ["audit-finding/test-old-return-article", "knowledge-sources/sources"] } }] },
        good: {
          id: "test-rewrite-return-article", title: "Test value: rewrite the return article", status: "active", trigger: "audit-finding", finding: "test-old-return-article", owner: "test-operations", target_date: "2026-03-09",
          steps: [{ id: "test-rewrite", step: "Rewrite the article", owner: "test-operations", due: "2026-03-09" }],
        },
        poor: { when: "the plan was dropped while the breach is still open", like: { status: "cancelled" }, then: { go_on: "A new plan is asked for, and it asks what stopped the first one.", leaves: [{ write: 0, is: { about: "Test value: operations, who looks after articles, answers for this breach. The first plan was dropped while the breach is still open, so this is a new one, and it says first what stopped the other. The return article is wrong because nobody told support when the return period changed. Operations rewrites it by January 16, and the new wording shows it was done. The test founder looks again on February 16.", basis: ["audit-finding/test-old-return-article", "corrective-action/test-rewrite-return-article", "knowledge-sources/sources"] } }] } },
        changed: { go_on: "This is what it watches for. A step done or a day moved changes which breaches count as late, and nothing is asked twice." },
        taken_back: { propose_again: "The breach has no plan again, so a new one is proposed." },
      },
      {
        record: KnowledgeSources, for: "who looks after that content, when the breach names no owner", needed: false,
        missing: { go_on: "The founder answers for the breach, and the request says that no keeper is on record.", leaves: [{ write: 0, is: { about: "Test value: the founder answers for this breach, and no keeper of articles is on record. The running plan does not say why it happened or who looks afterwards. The return article is wrong because nobody told support when the return period changed. Operations rewrites it by March 9, and the new wording shows it was done. The test founder looks again on April 1.", basis: ["audit-finding/test-old-return-article", "corrective-action/test-rewrite-return-article"] } }] },
        good: sourceMap,
        poor: { when: "it names no keeper for that content", like: { rules: [] }, then: { go_on: "The founder answers for the breach until a keeper is named.", leaves: [{ write: 0, is: { about: "Test value: the founder answers for this breach, and no keeper of articles is named yet. The running plan does not say why it happened or who looks afterwards. The return article is wrong because nobody told support when the return period changed. Operations rewrites it by March 9, and the new wording shows it was done. The test founder looks again on April 1.", basis: ["audit-finding/test-old-return-article", "corrective-action/test-rewrite-return-article"] } }] } },
        changed: { mark: "Steps not yet done are marked when their keeper has changed, so the new one can agree to them or not." },
        taken_back: { mark: "Steps given to someone because of it are marked, and the founder holds them meanwhile." },
      },
    ],
    tries: [
      {
        when: "the file says what the breach harmed", reads: { "audit-finding": { effect: "Test value: two customers sent goods back too late and were refused" } },
        leaves: [{ write: 1, not_written: true }],
      },
      {
        when: "it is another breach, with a plan of its own", reads: { "audit-finding": { id: "test-second-breach" }, "corrective-action": { id: "test-second-plan", finding: "test-second-breach" } },
        leaves: [{ write: 0, is: { id: "wants-corrective-action--corrective-action--content-that-breaks-a-rule-test-second-breach", basis: ["audit-finding/test-second-breach", "corrective-action/test-second-plan", "knowledge-sources/sources"] } },
          { write: 1, is: { id: "wants-audit-finding--audit-finding--what-the-file-does-not-say-test-second-breach", basis: ["audit-finding/test-second-breach"] } }],
      },
    ],
    left: [
      { contents: [5], why: "A plan's steps have no field yet that tells the repair from what stops it coming back." },
      { contents: [8], why: "What is open or late is worked out from each plan's status, its date and its steps whenever it is shown." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
