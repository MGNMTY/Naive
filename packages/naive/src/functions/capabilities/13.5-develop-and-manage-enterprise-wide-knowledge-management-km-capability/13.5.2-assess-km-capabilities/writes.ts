// What the silent activities of 13.5.2 "Assess KM capabilities" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../../records/types/where-used.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** What a level rests on, as one judgement of the three areas answers it. */
const levelsAnswered = (people: string, process: string, technology: string) => [
  { question: "Does every article have an owner?", answer: people, shown_by: "the articles" },
  { question: "Is there one way of keeping knowledge, and is it in use?", answer: process, shown_by: "the processes" },
  { question: "Are the copies of each fact known?", answer: technology, shown_by: "the list of where facts are used" },
];
const ONE_OWNERLESS = "Test value: no, 1 of 3 has none", IN_USE = "Test value: yes, one process, and people work by it", LISTED = "Test value: yes, one fact is listed with its copy";

export const writes: Specifications = {
  "13.5.2.1": {
    leaves: "One reading each for people, process and technology says how far along the business is at keeping what it knows, a person stands behind the judgement of them and what to keep, change or stop, and where the lowest of them is below the target, one proposed project would raise it.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for people, each time the assessment is made",
        fields: {
          id: { set: "the measure, the area and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the assessment" },
          entity: { set: "people" },
          value: { computed: ["knowledge-article.status", "knowledge-article.owner", "knowledge-article.review_due", "knowledge-article.reuse_count"], by: "1 when no article is approved, 2 when at least one is, 3 when each article also has an owner and is not past the day it must be read again, and 4 when each also has a count of how often it was used. The records cannot show a level 5" },
          count: { computed: ["knowledge-article.id"], by: "how many articles there are" },
          source: { set: "the articles" },
          inputs: { computed: ["knowledge-article.id"], by: "each article, with the version read" },
          note: { written: ["knowledge-article.status", "knowledge-article.owner", "knowledge-article.review_due", "knowledge-article.reuse_count"], saying: "the first condition of the next level that does not hold" },
        },
        example: {
          id: "test-knowledge-level-people-2026-01-02", metric: "test-knowledge-level", as_of: "2026-01-02", entity: "people", value: 2, count: 3, source: "the articles",
          inputs: [{ route: "capabilities/knowledge-articles/test-send-the-first-invoice", version: "1" }, { route: "capabilities/knowledge-articles/test-open-the-shop", version: "1" }, { route: "capabilities/knowledge-articles/test-close-the-shop", version: "1" }], note: "Test value: level 3 needs an owner on every article, and 1 of 3 has none",
        },
        closes: [4],
      },
      {
        record: MetricReading, act: "create", one: "one reading for process, each time the assessment is made",
        fields: {
          id: { set: "the measure, the area and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the assessment" },
          entity: { set: "process" },
          value: { computed: ["process.status", "process.measures"], by: "1 when no way of keeping knowledge is written, 2 when it is a draft, 3 when it is in use, and 4 when its runs are also measured. The records cannot show a level 5" },
          count: { computed: ["process.id"], by: "how many processes for keeping knowledge there are" },
          source: { set: "the processes" },
          inputs: { computed: ["process.id"], by: "each such process, with the version read" },
          note: { written: ["process.status", "process.measures"], saying: "the first condition of the next level that does not hold" },
        },
        example: {
          id: "test-knowledge-level-process-2026-01-02", metric: "test-knowledge-level", as_of: "2026-01-02", entity: "process", value: 3, count: 1, source: "the processes",
          inputs: [{ route: "capabilities/processes/answers-caught-and-reused", version: "1" }], note: "Test value: level 4 needs the runs of the process to be measured, and none are",
        },
        closes: [],
      },
      {
        record: MetricReading, act: "create", one: "one reading for technology, each time the assessment is made",
        fields: {
          id: { set: "the measure, the area and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the assessment" },
          entity: { set: "technology" },
          value: { computed: ["where-used.facts"], by: "1 when no fact is listed, 3 when facts are listed with the places they are copied to, and 4 when no copy waits for a person to change it. Listing them at all is enough for level 3, so nothing stands at 2, and the records cannot show a level 5" },
          count: { computed: ["where-used.facts"], by: "how many facts are listed" },
          source: { set: "the list of where facts are used" },
          inputs: { computed: ["where-used.facts"], by: "the list, with the version read, when it lists a fact" },
          note: { written: ["where-used.facts"], saying: "the first condition of the next level that does not hold" },
        },
        example: {
          id: "test-knowledge-level-technology-2026-01-02", metric: "test-knowledge-level", as_of: "2026-01-02", entity: "technology", value: 3, count: 1, source: "the list of where facts are used",
          inputs: [{ route: "knowledge/where-used", version: "1" }], note: "Test value: level 4 needs copies that change by themselves, and 1 waits for a person",
        },
        closes: [],
      },
      {
        record: PerformanceAssessment, act: "create", one: "one judgement each time the levels are read",
        fields: {
          id: { set: "that it judges the levels, and the day" }, subject: { set: "How well the business keeps and reuses what it knows" }, assessed_on: { set: "the day of the assessment" },
          assessed_by: { asked: "Who stands behind this judgement?" },
          against: { computed: ["metric.name", "metric.target"], by: "the name of the measure and the level it aims for in every area" },
          judgement: { computed: ["metric.target", "knowledge-article.owner", "process.status", "where-used.facts"], by: "met when all three levels reach the target, partly met when one or two do, not met when none does, and unclear when the measure names no target" },
          readings: { set: "the three readings of the same day" },
          answers: { written: ["knowledge-article.status", "knowledge-article.owner", "knowledge-article.review_due", "knowledge-article.reuse_count", "process.status", "where-used.facts"], saying: "the answer to each question that settles a level, with its count and the records that show it" },
          advice: { written: ["knowledge-article.title", "knowledge-article.owner", "process.name", "where-used.facts"], saying: "which efforts to keep knowledge to keep, change or stop, and why" },
        },
        example: {
          id: "knowledge-levels-2026-01-02", subject: "How well the business keeps and reuses what it knows", assessed_on: "2026-01-02", assessed_by: "test-founder", against: "How well we keep knowledge: level 3 in every area", judgement: "partly-met",
          readings: ["test-knowledge-level-people-2026-01-02", "test-knowledge-level-process-2026-01-02", "test-knowledge-level-technology-2026-01-02"],
          answers: levelsAnswered(ONE_OWNERLESS, IN_USE, LISTED),
          advice: [{ do: "keep", what: "Test value: the one process for catching an answer", why: "People work by it" }, { do: "change", what: "Test value: name an owner when an article is approved", why: "An article nobody owns is not read again" }],
        },
        closes: [1, 3, 5],
      },
      {
        record: Project, act: "create", one: "one proposed project to raise the area that stands lowest, since the weakest area holds the others back. It mends what the present way lacks, while the project of 13.5.1.6 brings a way in",
        only_when: "the lowest of the three levels is below the target of the measure, and no project that is proposed or under way names this measure among its benefits", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "that it raises how we keep knowledge, and the day" }, name: { written: ["metric.name", "knowledge-article.owner", "process.status", "where-used.facts"], saying: "the area to raise, which is the lowest, and people before process before technology when two are as low, with the level it should reach" },
          purpose: { asked: "What would be easier in your week if this area were one level better?" },
          problem: { written: ["knowledge-article.owner", "knowledge-article.review_due", "process.status", "where-used.facts"], saying: "each condition of the next level that does not hold today, with how many records miss it" },
          sponsor: { asked: "Who answers for whether this was worth doing?" },
          deliverables: { written: ["metric.measurement_function"], saying: "what must be in place for the next level, and nothing beyond it" },
          benefits: { computed: ["metric.id", "metric.name", "knowledge-article.owner", "process.status", "where-used.facts"], by: "one line for the business: the name of the measure, its id, and the level one above the lowest of the three readings as the target" },
          status: { set: "proposed" },
        },
        example: {
          id: "raise-how-we-keep-knowledge-2026-01-02", name: "Test value: bring people from level 2 to level 3", purpose: "Test value: I can be away for a week", problem: "Test value: 1 of 3 articles has no owner", sponsor: "test-founder",
          deliverables: ["An owner on every article"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 3, for: "business" }], status: "proposed",
        },
        closes: [6],
      },
    ],
    reads: [
      {
        record: Metric, for: "what must be true to reach each level, and the level the business wants", needed: true,
        missing: { ask: "What would you have to see to say that you keep knowledge a little, well or very well? Your answer becomes the measure." },
        good: {
          id: "test-knowledge-level", name: "How well we keep knowledge", information_need: "Test value: which area holds us back?", kind: "derived", attribute: "level from 1 to 5", unit: "level",
          measurement_function: "Test value: 1 nothing is written, 2 some is, 3 all has an owner and a way of working, 4 its use is counted, 5 the counts lead to changes", target: { value: 3, direction: "up" }, status: "active",
        },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which measure of the levels takes its place?" } },
        changed: { propose_again: "The areas are read again under the new levels. Readings under the old ones are not set beside them." },
        taken_back: { mark: "Every reading of it is marked, because nothing says what its levels meant." },
      },
      {
        record: KnowledgeArticle, for: "what is written down, who owns it, whether it is kept fresh and used", needed: false,
        missing: { go_on: "Having nothing written down is itself the finding. People is read as the first level.", leaves: [
          { write: 0, is: { value: 1, count: 0, inputs: [], note: "Test value: level 2 needs something written down, and nothing is" } },
          { write: 3, is: { answers: levelsAnswered("Test value: no article is written", IN_USE, LISTED) } },
          { write: 4, is: { name: "Test value: bring people from level 1 to level 2", problem: "Test value: no answer is written down", deliverables: ["The first answers written down"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 2, for: "business" }] } },
        ] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", review_due: "2026-06-30", reuse_count: 4, status: "approved" },
        also: [
          { id: "test-open-the-shop", title: "Test: open the shop", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", reuse_count: 2, status: "approved" },
          { id: "test-close-the-shop", title: "Test: close the shop", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", status: "approved" },
        ],
        poor: { when: "it is still a draft", like: { status: "draft" }, then: { go_on: "It is counted as begun and not as knowledge others can use.", leaves: [
          { write: 0, is: { value: 1, count: 1, inputs: [{ route: "capabilities/knowledge-articles/test-send-the-first-invoice", version: "1" }], note: "Test value: level 2 needs an article that is approved, and the only one is a draft" } },
          { write: 3, is: { answers: levelsAnswered("Test value: the only article is a draft with no owner", IN_USE, LISTED) } },
          { write: 4, is: { name: "Test value: bring people from level 1 to level 2", problem: "Test value: the only article is still a draft", deliverables: ["One article approved"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 2, for: "business" }] } },
        ] } },
        changed: { go_on: "The reading says what was so on its day. The next one takes the change in." },
        taken_back: { go_on: "The next reading counts one fewer. The old one still says what was there that day." },
      },
      {
        record: Process, for: "whether the way of keeping knowledge is written down and in use", needed: false,
        missing: { go_on: "Process is read as the first level, because each person does it their own way.", leaves: [
          { write: 1, is: { value: 1, count: 0, inputs: [], note: "Test value: level 2 needs a way of keeping knowledge to be written, and none is" } },
          { write: 3, is: { answers: levelsAnswered(ONE_OWNERLESS, "Test value: no way is written down", LISTED) } },
          { write: 4, is: { name: "Test value: bring process from level 1 to level 2", problem: "Test value: each person keeps what they know in their own way", deliverables: ["One way of keeping knowledge written down"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 2, for: "business" }] } },
        ] },
        good: { id: "answers-caught-and-reused", name: "Catch an answer and use it again", purpose: "Test value", trigger: "The same question comes a second time", owner: "test-founder", status: "active" },
        poor: { when: "it is written and nobody works by it yet", like: { status: "draft" }, then: { go_on: "It counts as begun, which is not enough for the level where work is done one way.", leaves: [
          { write: 1, is: { value: 2, note: "Test value: level 3 needs the process to be in use, and it is still a draft" } },
          { write: 3, is: { answers: levelsAnswered(ONE_OWNERLESS, "Test value: one is written, and nobody works by it yet", LISTED) } },
        ] } },
        changed: { go_on: "The reading stands for its day. The next one reads the new steps." },
        taken_back: { mark: "The proposed project is marked, because process may now be the lowest area." },
      },
      {
        record: WhereUsed, for: "whether each fact is kept in one place and its copies are known", needed: false,
        missing: { go_on: "Technology is read as the first level, and the note says nobody has listed where facts are copied.", leaves: [
          { write: 2, is: { value: 1, count: 0, inputs: [], note: "Test value: level 2 needs a list of where facts are copied, and nobody has made one" } },
          { write: 3, is: { answers: levelsAnswered(ONE_OWNERLESS, IN_USE, "Test value: no, nobody has listed them") } },
          { write: 4, is: { name: "Test value: bring technology from level 1 to level 2", problem: "Test value: nobody has listed where facts are copied", deliverables: ["A list of where facts are copied"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 2, for: "business" }] } },
        ] },
        good: { facts: [{ id: "test-price", parent: { route: "purpose/product/test-app", pointer: "/price" }, children: [{ source: "venture", path: "test-page.md", match: { kind: "text", template: "{value} dollars a month" }, status: "live", deliver: "person" }] }] },
        poor: { when: "it lists no facts", like: { facts: [] }, then: { go_on: "The same as when there is no list.", leaves: [
          { write: 2, is: { value: 1, count: 0, inputs: [], note: "Test value: level 2 needs a list of where facts are copied, and nobody has made one" } },
          { write: 3, is: { answers: levelsAnswered(ONE_OWNERLESS, IN_USE, "Test value: no, nobody has listed them") } },
          { write: 4, is: { name: "Test value: bring technology from level 1 to level 2", problem: "Test value: nobody has listed where facts are copied", deliverables: ["A list of where facts are copied"], benefits: [{ what: "How well we keep knowledge", metric: "test-knowledge-level", target: 2, for: "business" }] } },
        ] } },
        changed: { go_on: "The next reading takes it in. This one stands for its day." },
        taken_back: { go_on: "The next reading puts technology at the first level again." },
      },
      {
        record: Project, for: "whether a project already raises this measure, so that no second one is proposed", needed: false,
        missing: { go_on: "No project raises it, so one is proposed.", leaves: [] },
        good: { id: "test-new-booking", name: "Test new booking", purpose: "Test value: clients book without calling", sponsor: "test-founder", status: "active", benefits: [{ what: "Test value: fewer missed calls", metric: "test-missed-calls", target: 2, for: "business" }] },
        poor: { when: "it has ended", like: { status: "completed" }, then: { go_on: "A project that has ended raises nothing any more, so one is proposed.", leaves: [] } },
        changed: { go_on: "The proposal stands until a person accepts it or turns it down." },
        taken_back: { go_on: "The next assessment proposes one again if the lowest area is still too low." },
      },
    ],
    tries: [
      {
        when: "the measure has another id and another name", reads: { metric: { id: "test-how-we-keep-things", name: "How our knowledge is kept" } },
        leaves: [
          { write: 0, is: { id: "test-how-we-keep-things-people-2026-01-02", metric: "test-how-we-keep-things" } },
          { write: 1, is: { id: "test-how-we-keep-things-process-2026-01-02", metric: "test-how-we-keep-things" } },
          { write: 2, is: { id: "test-how-we-keep-things-technology-2026-01-02", metric: "test-how-we-keep-things" } },
          { write: 3, is: { against: "How our knowledge is kept: level 3 in every area", readings: ["test-how-we-keep-things-people-2026-01-02", "test-how-we-keep-things-process-2026-01-02", "test-how-we-keep-things-technology-2026-01-02"] } },
          { write: 4, is: { benefits: [{ what: "How our knowledge is kept", metric: "test-how-we-keep-things", target: 3, for: "business" }] } },
        ],
      },
      {
        when: "every article has an owner", reads: { "knowledge-article": { owner: "test-founder" } },
        leaves: [{ write: 0, is: { value: 3, note: "Test value: level 4 needs a count of how often each article is used, and 1 of 3 has none" } }, { write: 3, is: { judgement: "met", answers: levelsAnswered("Test value: yes, all 3 have one", IN_USE, LISTED) } }, { write: 4, not_written: true }],
      },
      {
        when: "a project under way already raises this measure", reads: { project: { benefits: [{ what: "Test value: an owner on every article", metric: "test-knowledge-level", target: 3, for: "business" }] } },
        leaves: [{ write: 4, not_written: true }],
      },
    ],
    left: [
      { contents: [2], why: "What each level takes belongs to the measure, in its levels, and whoever defines the measure writes it. This activity reads it." },
    ],
  },
  "13.5.2.2": {
    leaves: "A person has judged the way we keep knowledge against its own steps, each weakness in it is asked to be put on file, and our figure stands beside one a like business has published, when a person knows of one.",
    writes: [
      {
        record: BenchmarkComparison, act: "create", one: "one comparison for each measure of keeping knowledge that a like business has published a figure for",
        only_when: "a person knows of a figure for the same thing that a business like this one has published. A very small business may find none, and the evaluation is finished without it", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it sets kept knowledge beside others, the measure and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day the outside figure was read" },
          our_value: { copied: "metric-reading.value" }, unit: { copied: "metric.unit" },
          peer_group: { asked: "Which businesses are enough like yours to compare with: what do they do, how large are they and where are they?" },
          median: { asked: "What figure does the source give for the business in the middle?" }, source: { asked: "Where was that figure published?" },
          comparable: { asked: "Did they count the same thing, over about the same time, in businesses about your size?" },
          comparability_note: { written: ["metric.measurement_function", "metric-reading.count", "metric-reading.as_of"], saying: "what we count and how much of it there is, so a reader can see where the two figures differ" },
        },
        example: {
          id: "kept-knowledge-beside-others-answers-used-again-2026-01-02", metric: "answers-used-again", as_of: "2026-01-02", our_value: 33, unit: "percent",
          peer_group: { description: "Test value: small service businesses that keep written answers", size: "under 10 people" }, median: 50, source: "test-published-survey", comparable: false,
          comparability_note: "Test value: ours is the share of approved articles used since the last reading. It rests on 12 articles, read on January 2.",
        },
        closes: [4],
      },
      {
        record: PerformanceAssessment, act: "create", one: "one judgement each time the way is evaluated",
        fields: {
          id: { set: "that it judges the way of keeping knowledge, and the day" }, subject: { set: "The way the business keeps and reuses what it knows" },
          record: { computed: ["process.id"], by: "the process that is judged, as type/id" }, assessed_on: { set: "the day of the evaluation" },
          assessed_by: { asked: "Who gives this judgement?" },
          against: { computed: ["process.name", "metric.name", "metric.target", "metric.unit"], by: "the steps of the process, each run right the first time, and the figure the measure aims for when it names one" },
          judgement: { asked: "Does this way do what it is held against: met, partly met, not met, or not clear yet?" },
          summary: { written: ["process.steps", "process.measures", "metric-reading.value"], saying: "what works and where the way falls short of its own steps, with the figures" },
          readings: { computed: ["metric-reading.id"], by: "the reading of our own figure" },
        },
        example: {
          id: "way-of-keeping-knowledge-2026-01-02", subject: "The way the business keeps and reuses what it knows", record: "process/answers-caught-and-reused", assessed_on: "2026-01-02", assessed_by: "test-founder",
          against: "The steps of Catch an answer and use it again, each run right the first time", judgement: "partly-met",
          summary: "Test value: answers are written down as the steps say. Only 3 of 12 came out right the first time, and a third are used again.", readings: ["answers-used-again-2026-01-02"],
        },
        closes: [1, 8],
      },
      asks({
        from: "13.5.2.2", wants: AuditFinding, subject: "how-knowledge-is-kept", closes: [6], drawn: ["process.steps", "process.measures", "knowledge-article.review_due", "metric-reading.value", "spend-register.amount"], basis: ["process/answers-caught-and-reused", "knowledge-article/test-send-the-first-invoice", "metric-reading/answers-used-again-2026-01-02", "spend-register/test-notes-tool"],
        saying: "each weakness in how knowledge is kept: what is so, what the process or the policy says should be so, why it happens and what it leads to, judged on our own records alone",
        about: "Test value: the process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. A third of the answers are used again. The notes tool costs 40 dollars a month.",
      }),
      asks({
        from: "13.5.2.2", wants: CorrectiveAction, subject: "knowledge-steps-not-right-first-time", closes: [7], drawn: ["process.owner", "process.steps", "process.measures"], basis: ["process/answers-caught-and-reused"],
        only_when: "the measures of the process say that not every run came out right the first time", due: { in_order: true, by: "rule" },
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
        missing: { go_on: "That nothing has been written although there is a way to do it is the first weakness reported.", leaves: [
          { write: 2, is: { about: "Test value: no article is on file, although there is a way to write one. That comes first. The process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. A third of the answers are used again. The notes tool costs 40 dollars a month.", basis: ["process/answers-caught-and-reused", "metric-reading/answers-used-again-2026-01-02", "spend-register/test-notes-tool"] } },
        ] },
        good: { id: "test-send-the-first-invoice", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", review_due: "2026-06-30", reuse_count: 4, status: "approved" },
        poor: { when: "it is past its date to be read again", like: { review_due: "2025-06-30" }, then: { go_on: "It is counted among the late ones, which is evidence for the finding.", leaves: [
          { write: 2, is: { about: "Test value: the process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. A third of the answers are used again. One article is past the day it must be read again. The notes tool costs 40 dollars a month." } },
        ] } },
        changed: { go_on: "One article does not alter the judgement of the way all are kept." },
        taken_back: { go_on: "The count in the next evaluation is one fewer." },
      },
      {
        record: SpendRegister, for: "what keeping knowledge costs, to weigh against what it brings", needed: false,
        missing: { go_on: "The finding says no money is spent on it, and that people's hours are not counted anywhere. It does not rest on a cost.", leaves: [
          { write: 2, is: { about: "Test value: the process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. A third of the answers are used again. No money is spent on it, and nobody counts the hours.", basis: ["process/answers-caught-and-reused", "knowledge-article/test-send-the-first-invoice", "metric-reading/answers-used-again-2026-01-02"] } },
        ] },
        good: { id: "test-notes-tool", vendor: "Test vendor", purpose: "Holds our notes", amount: 40, currency: "USD", cadence: "monthly", account: "test-bank", function: "capabilities", status: "active" },
        poor: { when: "it has been cancelled", like: { status: "cancelled" }, then: { go_on: "It is not counted in what it costs now.", leaves: [
          { write: 2, is: { about: "Test value: the process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. A third of the answers are used again. The notes tool was cancelled, so it costs nothing now." } },
        ] } },
        changed: { go_on: "The next evaluation weighs the new price. A finding about how work is done does not rest on it." },
        taken_back: { go_on: "The cost is worked out from the lines that are left." },
      },
    ],
    tries: [
      {
        when: "the process, the measure and its reading are others",
        reads: {
          process: { id: "test-answers-kept" },
          metric: { id: "test-answers-used", unit: "articles", target: { value: 8, direction: "up" }, measurement_function: "approved articles whose reuse_count has grown since the last reading" },
          "metric-reading": { id: "test-answers-used-2026-01-02", metric: "test-answers-used", value: 5 },
        },
        leaves: [
          { write: 0, is: { id: "kept-knowledge-beside-others-test-answers-used-2026-01-02", metric: "test-answers-used", our_value: 5, unit: "articles", comparability_note: "Test value: ours is the number of approved articles used since the last reading. It rests on 12 articles, read on January 2." } },
          { write: 1, is: { record: "process/test-answers-kept", against: "The steps of Catch an answer and use it again, each run right the first time, and Answers used again at 8 articles or more", readings: ["test-answers-used-2026-01-02"], summary: "Test value: answers are written down as the steps say. Only 3 of 12 came out right the first time, and five are used again." } },
          { write: 2, is: { about: "Test value: the process says somebody else tries each page. Only 3 of 12 came out right the first time, because one person is asked to try them all. Five of the answers are used again. The notes tool costs 40 dollars a month.", basis: ["process/test-answers-kept", "knowledge-article/test-send-the-first-invoice", "metric-reading/test-answers-used-2026-01-02", "spend-register/test-notes-tool"] } },
          { write: 3, is: { basis: ["process/test-answers-kept"] } },
        ],
      },
      {
        when: "every run came out right the first time", reads: { process: { measures: { runs: 12, cycle_time_days: 2, rework_rate: 0, first_pass_yield: 1, as_of: "2026-01-02" } } },
        leaves: [{ write: 1, is: { summary: "Test value: all 12 came out right the first time, and still only a third are used again." } }, { write: 2, is: { about: "Test value: all 12 pages came out right the first time, and still only a third of the answers are used again. The notes tool costs 40 dollars a month." } }, { write: 3, not_written: true }],
      },
    ],
    left: [
      { contents: [2], why: "The processes already hold the steps, the tools and whether each is in use. This activity reads them and does not write them again." },
      { contents: [3], why: "An answer to a survey can only name a customer. It has no field for a person of the business who answered." },
      { contents: [5], why: "Finance already keeps each payment. This activity reads it and does not write it again." },
    ],
  },
  "13.5.2.3": {
    leaves: "How the gaps were looked for is asked to be written up, each question no article answers has a request for one, and where an area falls short its gap and what will close it are asked of their owners.",
    writes: [
      asks({
        from: "13.5.2.3", wants: KnowledgeArticle, subject: "unanswered-question", of: { field: "support-case.repeat_of", id: "test-case-1" }, closes: [5], drawn: ["support-case.summary", "support-case.repeat_of", "support-case.resolution", "knowledge-article.title", "knowledge-article.keywords"], basis: ["support-case/test-case-2", "support-case/test-case-1"],
        only_when: "a support case asks something that the title and keywords of no approved article cover", due: { in_order: true, by: "rule" },
        one: "one request for each question no article answers. The article is not written here, although this function keeps articles: an answer given once may not be right for everyone, so whoever knows it writes it by the steps of 13.5.1.5",
        saying: "the question no article answers, in the words people used, and the answer they were given if there was one",
        about: "Test value: write down how a client changes their address. The question came twice, and no article answers it. The client was told to send a message with the new address.",
      }),
      asks({
        from: "13.5.2.3", wants: ResearchSynthesis, subject: "what-people-cannot-look-up", closes: [1], drawn: ["support-case.kind", "metric-reading.note", "goal.statement"], basis: ["support-case/test-case-2", "support-case/test-case-1", "metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"],
        saying: "how the gaps were looked for, over what time, and who was asked, with the people inside the business asked as well as the clients",
        about: "Test value: what do we need to know and cannot look up, to keep ten clients for a year? Read the questions clients sent in, and ask each person in the business what they last had to ask somebody else.",
      }),
      asks({
        from: "13.5.2.3", wants: AuditFinding, subject: "gaps-in-kept-knowledge", closes: [2, 3, 4, 6], drawn: ["metric-reading.value", "metric-reading.note", "goal.statement", "support-case.summary"],
        only_when: "the level read for the area is below 3, the first at which all that is written has an owner", due: { in_order: true, by: "rule" },
        basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients", "support-case/test-case-2", "support-case/test-case-1"],
        saying: "for each area where knowledge falls short: how it stands now, what our own goal calls for, why the gap is there, what it costs, and how serious it is beside the others",
        about: "Test value: what people know stands at level 2, because 4 of 12 articles have no owner. The goal of ten clients who stay a year needs answers that stay right. Clients already had to ask twice how to change an address. This gap comes first.",
      }),
      asks({
        from: "13.5.2.3", wants: CorrectiveAction, subject: "gaps-in-kept-knowledge", closes: [7], drawn: ["metric-reading.note", "knowledge-article.owner", "goal.due"], basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "knowledge-article/test-article-1", "goal/test-first-ten-clients"],
        only_when: "the level read for the area is below 3, the first at which all that is written has an owner", due: { in_order: true, by: "rule" },
        saying: "that whoever answers says what is already being done about each gap, what is still needed to close it, and one owner and a day for each step",
        about: "Test value: say what is already under way. Still needed: operations, who owns the invoice article, finds an owner for the 4 articles without one by January 30, long before the goal is due on December 31.",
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
        missing: { go_on: "Before the first client there are none, so no article is asked for. The gaps are looked for by asking the people in the business.", leaves: [
          { write: 0, not_written: true },
          { write: 1, is: { about: "Test value: what do we need to know and cannot look up, to keep ten clients for a year? No client has asked anything yet, so ask each person in the business what they last had to ask somebody else.", basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"] } },
          { write: 2, is: { about: "Test value: what people know stands at level 2, because 4 of 12 articles have no owner. The goal of ten clients who stay a year needs answers that stay right. This gap comes first.", basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"] } },
        ] },
        good: { id: "test-case-2", opened: "2025-12-10T09:00:00Z", channel: "email", kind: "question", summary: "How do I change my address?", status: "resolved", resolution: "Send a message with the new address", repeat_of: "test-case-1" },
        also: [{ id: "test-case-1", opened: "2025-12-03T09:00:00Z", channel: "email", kind: "question", summary: "How do I change my address?", status: "resolved", resolution: "Send a message with the new address" }],
        poor: { when: "it is not answered yet, and it repeats an older one", like: { status: "open", resolution: "", repeat_of: "test-case-0" }, then: { go_on: "The question still counts. The request says the answer has yet to be found.", leaves: [
          { write: 0, is: { id: "wants-knowledge-article--knowledge-article--unanswered-question-test-case-0", about: "Test value: write down how a client changes their address. A client asked, and no article answers it. The answer has yet to be found.", basis: ["support-case/test-case-2"] } },
          { write: 1, is: { basis: ["support-case/test-case-2", "metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"] } },
          { write: 2, is: { about: "Test value: what people know stands at level 2, because 4 of 12 articles have no owner. The goal of ten clients who stay a year needs answers that stay right. A client already had to ask how to change an address. This gap comes first.", basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients", "support-case/test-case-2"] } },
        ] } },
        changed: { go_on: "A case that moves on does not alter that the question was asked." },
        taken_back: { mark: "The request is marked when no other case asks the same." },
      },
      {
        record: KnowledgeArticle, for: "whether the answer is already written somewhere", needed: false,
        missing: { go_on: "Every question counts as unanswered, and the ones that come back most are asked for first.", leaves: [
          { write: 3, is: { about: "Test value: say what is already under way. Still needed: somebody is named to find an owner for the 4 articles without one by January 30, long before the goal is due on December 31.", basis: ["metric-reading/test-knowledge-level-people-2026-01-02", "goal/test-first-ten-clients"] } },
        ] },
        good: { id: "test-article-1", title: "Test: send the first invoice", issue: "Test value", resolution: "Test value", owner: "test-operations", keywords: ["invoice", "first bill"], review_due: "2026-06-30", status: "approved" },
        poor: { when: "it has been retired", like: { status: "retired", title: "Test: change an address", keywords: ["address"] }, then: { go_on: "It does not count as an answer. The request names it, so the new page can start from it.", leaves: [
          { write: 0, is: { about: "Test value: write down how a client changes their address. The question came twice, and the article that answered it was retired. Start from that one. The client was told to send a message with the new address.", basis: ["support-case/test-case-2", "support-case/test-case-1", "knowledge-article/test-article-1"] } },
          { write: 3, is: { about: "Test value: say what is already under way. Still needed: operations, who owned the address article, finds an owner for the 4 articles without one by January 30, long before the goal is due on December 31." } },
        ] } },
        changed: { mark: "When a page comes to answer the question, the request for a new one is marked as perhaps not needed." },
        taken_back: { propose_again: "The question it answered is open again, so a request for it is proposed." },
      },
    ],
    tries: [
      {
        when: "the case, the reading, the goal and the article are others",
        reads: { "support-case": { id: "test-case-3" }, "metric-reading": { id: "test-knowledge-level-people-2026-01-01", as_of: "2026-01-01" }, goal: { id: "test-ten-who-stay" }, "knowledge-article": { id: "test-article-2" } },
        leaves: [
          { write: 0, is: { basis: ["support-case/test-case-3", "support-case/test-case-1"] } },
          { write: 1, is: { basis: ["support-case/test-case-3", "support-case/test-case-1", "metric-reading/test-knowledge-level-people-2026-01-01", "goal/test-ten-who-stay"] } },
          { write: 2, is: { basis: ["metric-reading/test-knowledge-level-people-2026-01-01", "goal/test-ten-who-stay", "support-case/test-case-3", "support-case/test-case-1"] } },
          { write: 3, is: { basis: ["metric-reading/test-knowledge-level-people-2026-01-01", "knowledge-article/test-article-2", "goal/test-ten-who-stay"] } },
        ],
      },
      {
        when: "an approved article answers the question", reads: { "knowledge-article": { title: "Test: change an address", keywords: ["address"] } },
        leaves: [
          { write: 0, not_written: true },
          { write: 3, is: { about: "Test value: say what is already under way. Still needed: operations, who owns the address article, finds an owner for the 4 articles without one by January 30, long before the goal is due on December 31." } },
        ],
      },
      {
        when: "the area stands at level 3", reads: { "metric-reading": { value: 3, note: "Test value: 1 of 12 articles has no count of how often it is used" } },
        leaves: [{ write: 2, not_written: true }, { write: 3, not_written: true }],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
