// What the silent activities of 13.5.2 "Assess KM capabilities" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../../records/types/where-used.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.5.2.1": {
    leaves: "One reading each for people, process and technology says how far along the business is at keeping what it knows, and where the lowest of them is too low, one proposed project would raise it.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each of the three areas, each time the assessment is made",
        fields: {
          id: { set: "the measure, the area and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the assessment" },
          entity: { set: "people, process or technology" },
          value: {
            computed: ["metric.measurement_function", "knowledge-article.owner", "knowledge-article.review_due", "knowledge-article.reuse_count", "process.status", "where-used.facts"],
            by: "the highest level whose every condition in the measure holds. People is read from who owns and uses articles, process from whether the way of keeping them is written and followed, technology from whether each fact is kept in one place",
          },
          count: { computed: ["knowledge-article.id"], by: "how many articles were looked at" },
          source: { set: "the articles, the processes and the list of where facts are used" },
          inputs: { computed: ["knowledge-article.id", "process.id"], by: "each record looked at, with the version read" },
          note: { written: ["knowledge-article.owner", "knowledge-article.review_due", "process.status"], saying: "the first condition of the next level that does not hold" },
        },
        example: {
          id: "test-knowledge-level-people-2026-01-02", metric: "test-knowledge-level", as_of: "2026-01-02", entity: "people", value: 2, count: 12, source: "the articles, the processes and the list of where facts are used",
          inputs: [{ route: "capabilities/knowledge-articles/test-send-the-first-invoice", version: "3" }], note: "Test value: level 3 needs an owner on every article, and 4 of 12 have none",
        },
        closes: [4],
      },
      {
        record: Project, act: "create", one: "one proposed project to raise the area that stands lowest, since the weakest area holds the others back. It mends what the present way lacks, while the project of 13.5.1.6 brings a way in",
        only_when: "the lowest area stands below the level the business wants, and no open project raises it",
        fields: {
          id: { set: "raise-how-we-keep-knowledge" }, name: { written: ["metric.name"], saying: "the area to raise and the level it should reach" },
          purpose: { asked: "What would be easier in your week if this area were one level better?" },
          problem: { written: ["knowledge-article.owner", "knowledge-article.review_due", "process.status"], saying: "each condition of the next level that does not hold today, with how many records miss it" },
          sponsor: { asked: "Who answers for whether this was worth doing?" },
          deliverables: { written: ["metric.measurement_function"], saying: "what must be in place for the next level, and nothing beyond it" },
          benefits: { computed: ["metric.id", "metric.measurement_function"], by: "the measure read here, with the level one above the lowest reading as the figure to reach" },
          status: { set: "proposed" },
        },
        example: {
          id: "raise-how-we-keep-knowledge", name: "Test value: bring people from level 2 to level 3", purpose: "Test value: I can be away for a week", problem: "Test value: 4 of 12 articles have no owner", sponsor: "test-founder",
          deliverables: ["An owner on every article"], benefits: [{ what: "Every article is looked after", metric: "test-knowledge-level", target: 3, for: "business" }], status: "proposed",
        },
        closes: [6],
      },
    ],
    reads: [
      {
        record: Metric, for: "what must be true to reach each level, which the reading is held to", needed: true,
        missing: { ask: "What would you have to see to say that you keep knowledge a little, well or very well? Your answer becomes the measure." },
        good: {
          id: "test-knowledge-level", name: "How well we keep knowledge", information_need: "Test value: which area holds us back?", kind: "derived", attribute: "level from 1 to 5", unit: "level",
          measurement_function: "Test value: 1 nothing is written, 2 some is, 3 all has an owner and a way of working, 4 its use is counted, 5 the counts lead to changes", status: "active",
        },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which measure of the levels takes its place?" } },
        changed: { propose_again: "The areas are read again under the new levels. Readings under the old ones are not set beside them." },
        taken_back: { mark: "Every reading of it is marked, because nothing says what its levels meant." },
      },
      {
        record: KnowledgeArticle, for: "what is written down, who owns it, whether it is kept fresh and used", needed: false,
        missing: { go_on: "Having nothing written down is itself the finding. People is read as the first level.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", reuse_count: 4, status: "approved" },
        poor: { when: "it is still a draft", like: { status: "draft" }, then: { go_on: "It is counted as begun and not as knowledge others can use.", leaves: [] } },
        changed: { go_on: "The reading says what was so on its day. The next one takes the change in." },
        taken_back: { go_on: "The next reading counts one fewer. The old one still says what was there that day." },
      },
      {
        record: Process, for: "whether the way of keeping knowledge is written down and in use", needed: false,
        missing: { go_on: "Process is read as the first level, because each person does it their own way.", leaves: [] },
        good: { id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active" },
        poor: { when: "it is written and nobody works by it yet", like: { status: "draft" }, then: { go_on: "It counts as begun, which is not enough for the level where work is done one way.", leaves: [] } },
        changed: { go_on: "The reading stands for its day. The next one reads the new steps." },
        taken_back: { mark: "The proposed project is marked, because process may now be the lowest area." },
      },
      {
        record: WhereUsed, for: "whether each fact is kept in one place and its copies are known", needed: false,
        missing: { go_on: "Technology is read as the first level, and the note says nobody has listed where facts are copied.", leaves: [] },
        good: { facts: [{ id: "test-price", parent: { route: "purpose/product/test-app", pointer: "/price" }, children: [{ source: "venture", path: "test-page.md", match: { kind: "text", template: "{value} dollars a month" }, status: "live", deliver: "person" }] }] },
        poor: { when: "it lists no facts", like: { facts: [] }, then: { go_on: "The same as when there is no list.", leaves: [] } },
        changed: { go_on: "The next reading takes it in. This one stands for its day." },
        taken_back: { go_on: "The next reading puts technology at the first level again." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 3, 5], why: "They wait for the drafted type performance-assessment. Until it stands, each reading names its day and its records, and a note says what holds the area back." },
      { contents: [2], why: "It waits for the drafted type maturity-scale. Until it stands, the measure says in words what each level takes." },
    ],
  },
  "13.5.2.2": {
    leaves: "Each weakness in the way we keep knowledge is asked to be put on file, and our figure stands beside one a like business has published, or the finding says that none was found.",
    writes: [
      {
        record: BenchmarkComparison, act: "create", one: "one comparison for each measure of keeping knowledge that a like business has published a figure for",
        only_when: "a business like this one has published a figure for the same thing. A very small business may find none, and the evaluation is finished without it",
        fields: {
          id: { set: "the measure, the words beside others, and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day the outside figure was read" },
          our_value: { copied: "metric-reading.value" }, unit: { copied: "metric.unit" },
          peer_group: { asked: "Which businesses are enough like yours to compare with: what do they do, how large are they and where are they?" },
          median: { asked: "What figure does the source give for the business in the middle?" }, source: { asked: "Where was that figure published?" },
          comparable: { asked: "Did they count the same thing, over about the same time, in businesses about your size?" },
          comparability_note: { written: ["metric.measurement_function", "metric-reading.count", "metric-reading.as_of"], saying: "what we count and how much of it there is, so a reader can see where the two figures differ" },
        },
        example: {
          id: "answers-used-again-beside-others-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", our_value: 33, unit: "percent",
          peer_group: { description: "Test value: small service businesses that keep written answers", size: "under 10 people" }, median: 50, source: "test-published-survey", comparable: false,
          comparability_note: "Test value: ours rests on 12 articles. Theirs counts every page opened, and ours only those used to answer somebody.",
        },
        closes: [4],
      },
      asks({
        from: "13.5.2.2", wants: AuditFinding, closes: [6], drawn: ["process.steps", "process.measures", "knowledge-article.review_due", "metric-reading.value", "spend-register.amount"], basis: ["process/answers-caught-and-reused", "metric-reading/answers-used-again-2026-01-02"],
        saying: "each weakness in how knowledge is kept: what is so, what the process or the policy says should be so, why it happens and what it leads to. When no figure of a like business was found, that it is judged on our own records alone",
        about: "Test value: the process says somebody else tries each page. 9 of 12 were never tried, because nobody has time set aside. Clients still call about things that are written down. One survey says half the pages are used elsewhere and a third are here, but it counts another way.",
      }),
      asks({
        from: "13.5.2.2", wants: CorrectiveAction, closes: [7], drawn: ["process.owner", "process.steps"], basis: ["process/answers-caught-and-reused"],
        only_when: "nobody is putting the weakness right yet",
        saying: "for each weakness, the steps that put it right, with one owner and a day for each",
        about: "Test value: operations tries three pages every Friday until all are done, by February 13. The founder looks at the result.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the way of keeping knowledge that is judged, its steps and the tools they use", needed: true,
        missing: { wait: "There is no way of working to judge yet. It opens once 13.5.1.5 has written one." },
        good: {
          id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active",
          steps: [{ id: "write", do: "Write the answer down", by: "whoever answers", uses: ["test-shared-notes"] }, { id: "try", do: "Somebody else follows the page once", by: "test-operations" }],
          measures: { runs: 12, cycle_time_days: 2, rework_rate: 0.2, first_pass_yield: 0.25, as_of: "2026-01-02" },
        },
        poor: { when: "nobody works by it yet", like: { status: "draft" }, then: { wait: "A way that was never tried cannot be judged. It opens once the process is in use." } },
        changed: { mark: "A finding about a step that has since changed is marked as perhaps already put right." },
        taken_back: { mark: "The findings are marked, because the way they judged is no longer used." },
      },
      {
        record: Metric, for: "what the figure counts, so it is only set beside a like one", needed: true,
        missing: { wait: "It opens once 13.5.1.5 or 13.5.1.9 has said how keeping knowledge is measured." },
        good: {
          id: "answers-used-again", name: "Answers used again", information_need: "Do the answers we write down get used?", kind: "derived", attribute: "articles used since the last reading", unit: "percent",
          measurement_function: "approved articles whose reuse_count has grown since the last reading, over all approved articles", status: "active",
        },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which figure now shows whether kept answers are used?" } },
        changed: { mark: "The comparison is marked as not comparable until a reading under the new rule stands." },
        taken_back: { mark: "The comparison is marked, because our side of it no longer means anything." },
      },
      {
        record: MetricReading, for: "our own figure, to set beside others", needed: true,
        missing: { wait: "It opens once the measure has been read for the first time." },
        good: { id: "answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", value: 33, count: 12 },
        poor: { when: "it rests on a single article", like: { count: 1 }, then: { wait: "One article used or not is no figure to compare. It opens once there are more." } },
        changed: { propose_again: "The comparison is made again with the corrected figure." },
        taken_back: { mark: "The comparison is marked, because our side of it is gone." },
      },
      {
        record: KnowledgeArticle, for: "whether what is written down is kept fresh and used", needed: false,
        missing: { go_on: "That nothing has been written although there is a way to do it is the first weakness reported.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", reuse_count: 4, status: "approved" },
        poor: { when: "it is past its date to be read again", like: { review_due: "2025-06-30" }, then: { go_on: "It is counted among the late ones, which is evidence for the finding.", leaves: [] } },
        changed: { go_on: "One article does not alter the judgement of the way all are kept." },
        taken_back: { go_on: "The count in the next evaluation is one fewer." },
      },
      {
        record: SpendRegister, for: "what keeping knowledge costs, to weigh against what it brings", needed: false,
        missing: { go_on: "The result says no money is spent on it, and that people's hours are not counted anywhere.", leaves: [] },
        good: { id: "test-notes-tool", vendor: "Test vendor", purpose: "Holds our notes", amount: 40, currency: "USD", cadence: "monthly", account: "test-bank", function: "capabilities", status: "active" },
        poor: { when: "it has been cancelled", like: { status: "cancelled" }, then: { go_on: "It is not counted in what it costs now.", leaves: [] } },
        changed: { go_on: "The next evaluation weighs the new price. A finding about how work is done does not rest on it." },
        taken_back: { go_on: "The cost is worked out from the lines that are left." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 8], why: "They wait for the drafted type performance-assessment, which holds what is judged, what it is held against and how well it did." },
      { contents: [2], why: "The processes already hold the steps, the tools and whether each is in use. This activity reads them and does not write them again." },
      { contents: [3], why: "An answer to a survey can only name a customer. It has no field for a person of the business who answered." },
      { contents: [5], why: "Finance already keeps each payment. This activity reads it and does not write it again." },
    ],
  },
  "13.5.2.3": {
    leaves: "Each question nobody can look up an answer to has a request for an article, and a wider gap, how it was looked for and what will close it are asked of their owners when there is one.",
    writes: [
      asks({
        from: "13.5.2.3", wants: KnowledgeArticle, closes: [5], drawn: ["support-case.summary", "support-case.repeat_of", "support-case.resolution", "knowledge-article.title", "knowledge-article.keywords"], basis: ["support-case/test-case-1", "support-case/test-case-2"],
        one: "one request for each question no article answers. The article is not written here, although this function keeps articles: an answer given once may not be right for everyone, so whoever knows it writes it by the steps of 13.5.1.5",
        saying: "the question no article answers, in the words people used, and the answer they were given if there was one",
        about: "Test value: write down how a client changes their address. Clients asked and found nothing. Each was told to send a message with the new address.",
      }),
      asks({
        from: "13.5.2.3", wants: ResearchSynthesis, closes: [1], drawn: ["support-case.kind", "metric-reading.note", "goal.statement"], basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"],
        only_when: "people were asked what they could not look up, and the questions on record were not enough",
        saying: "how the gaps were looked for, over what time, and who was asked, with the people inside the business asked as well as the clients",
        about: "Test value: what do we need to know and cannot look up? Read the client questions since October and ask each of the three of us what we last had to ask somebody else.",
      }),
      asks({
        from: "13.5.2.3", wants: AuditFinding, closes: [2, 3, 4, 6], drawn: ["metric-reading.value", "metric-reading.note", "goal.statement", "knowledge-article.review_due", "support-case.summary"],
        only_when: "a whole area falls short of what the goal needs, and not only one answer",
        basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"],
        saying: "for each area where knowledge falls short: how it stands now, what our own goal calls for, why the gap is there, what it costs, and how serious it is beside the others",
        about: "Test value: only the founder knows how prices are set. The goal of ten clients needs two people who can quote. It was never written because nobody asked. Quotes wait up to four days. This one comes first.",
      }),
      asks({
        from: "13.5.2.3", wants: CorrectiveAction, closes: [7], drawn: ["metric-reading.note", "knowledge-article.owner", "goal.due"], basis: ["metric-reading/test-knowledge-level-people-2026-01-02"],
        only_when: "such an area falls short and nobody is closing the gap yet",
        saying: "what is already being done about each gap, what is still needed to close it, and one owner and a day for each step",
        about: "Test value: the founder writes how prices are set by January 23. Operations makes one quote from the page alone by January 30. Nothing is under way yet.",
      }),
    ],
    reads: [
      {
        record: MetricReading, for: "how far along each area is and what holds it back, which 13.5.2.1 reads", needed: true,
        missing: { wait: "It opens once 13.5.2.1 has said how things stand." },
        good: { id: "test-knowledge-level-people-2026-01-02", metric: "test-knowledge-level", as_of: "2026-01-02", entity: "people", value: 2, count: 12, note: "Test value: 4 of 12 articles have no owner" },
        poor: { when: "it says nothing about what holds the area back", like: { note: "" }, then: { ask: "What did you last need to know that you could not look up?" } },
        changed: { propose_again: "The gaps in that area are worked out again, and only those that differ are asked for again." },
        taken_back: { mark: "The findings asked for from it are marked, because how things stand is not known." },
      },
      {
        record: Goal, for: "what the business is after, which says what it has to know", needed: true,
        missing: { wait: "Without a goal nothing says how much knowledge is enough. It opens once one is set." },
        good: { id: "test-first-ten-clients", statement: "Test value: ten clients who stay a year", kind: "venture", status: "active", due: "2026-12-31" },
        poor: { when: "it has been dropped", like: { status: "dropped" }, then: { wait: "It opens once a goal stands in its place." } },
        changed: { propose_again: "Which gaps come first is judged again under the new goal." },
        taken_back: { mark: "The findings are marked, because what they were measured against is gone." },
      },
      {
        record: SupportCase, for: "the questions people had to ask", needed: false,
        missing: { go_on: "Before the first client there are none. The requests come from what people in the business say they had to ask.", leaves: [] },
        good: { id: "test-case-2", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "question", summary: "How do I change my address?", status: "resolved", resolution: "Send a message with the new address", repeat_of: "test-case-1" },
        poor: { when: "it is not answered yet", like: { status: "open" }, then: { go_on: "The question still counts. The request says the answer has yet to be found.", leaves: [] } },
        changed: { go_on: "A case that moves on does not alter that the question was asked." },
        taken_back: { mark: "The request is marked when no other case asks the same." },
      },
      {
        record: KnowledgeArticle, for: "whether the answer is already written somewhere", needed: false,
        missing: { go_on: "Every question counts as unanswered, and the ones that come back most are asked for first.", leaves: [] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", keywords: ["invoice", "first bill"], review_due: "2026-06-30", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { go_on: "It does not count as an answer. The request names it, so the new page can start from it.", leaves: [] } },
        changed: { mark: "When a page comes to answer the question, the request for a new one is marked as perhaps not needed." },
        taken_back: { propose_again: "The question it answered is open again, so a request for it is proposed." },
      },
    ],
    tries: [],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
