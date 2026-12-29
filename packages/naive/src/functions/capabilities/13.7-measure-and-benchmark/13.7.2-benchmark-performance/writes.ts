// What the silent activities of 13.7.2 "Benchmark performance" are to write.
// A person agreed it (../../specified.ts), and the elements and the program do what it says.

import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.7.2.2": {
    leaves: "One decision says where figures about other businesses may come from, one process says how they are compared, and each measure chosen says exactly what it counts, so that two figures can be set side by side.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the sources, taken again when the industry is described anew or the way of comparing is due to be looked at",
        fields: {
          id: { set: "the words where figures about others come from, and the day it was asked" },
          question: { set: "Where do we get figures about businesses like ours?" },
          options: { written: ["metric.name", "metric.attribute", "industry-anatomy.name"], saying: "each public source that has these measures for this kind of business, with what it leaves out. A source that is not public is never listed" },
          answer: { asked: "Which of these sources will you use?" },
          reasons: { asked: "Why do you trust this one, and what is wrong with it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "where-figures-about-others-come-from-2026-01-02", question: "Where do we get figures about businesses like ours?",
          options: ["The yearly survey of a test trade group, which has few small firms", "The figures a test statistics office gives by size of firm, two years old"],
          answer: "The figures a test statistics office gives by size of firm, two years old",
          reasons: [
            { claim: "Test value: it is the only one that shows firms of under ten people", kind: "for" },
            { claim: "Test value: it is two years behind", kind: "against" },
          ],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [4],
      },
      {
        record: Process, act: "create", one: "the one process of comparing the business with others",
        fields: {
          id: { set: "compare-with-others" }, name: { set: "Compare with others" },
          purpose: { asked: "What do you want to find out by comparing yourself with others, and what would you do with the answer?" },
          trigger: { set: "The day of the next comparison, or a measure that has a year of readings for the first time" },
          owner: { asked: "Who does this?" },
          steps: { written: ["metric.name", "metric.unit", "metric.measurement_function"], saying: "how the figure is found, by whom and with what tool, and the check that both figures count the same thing before they are put side by side" },
          review_due: { asked: "On what day should we look at this way of comparing again?" },
          status: { set: "draft" },
        },
        example: {
          id: "compare-with-others", name: "Compare with others", purpose: "Test value: to see whether late deliveries are our problem or everybody's", trigger: "The day of the next comparison, or a measure that has a year of readings for the first time", owner: "test-founder",
          steps: [
            { id: "find", do: "Find the figure for firms of our size and write down where it stands", by: "test-founder", uses: ["A web browser"] },
            { id: "same-thing", do: "Read how the source counts it. If it counts something else, stop and say so", by: "test-founder", control_point: true },
          ],
          review_due: "2027-01-02", status: "draft",
        },
        closes: [1, 2, 6, 8],
      },
      {
        record: Metric, act: "modify", one: "each measure chosen for comparing, made exact. Three are plenty for a small business. What it counts stays the same: to count something else is a new measure",
        only_when: "the measure does not yet say how it is worked out, which records it comes from, or what it leaves out", due: { in_order: true, by: "rule" },
        fields: {
          measurement_function: { written: ["metric.attribute", "metric.information_need", "metric.unit"], saying: "what is counted over what, so exactly that a reader could tell whether a source counts the same" },
          sources: { asked: "Which of your own records does this figure come from?" },
          boundary: { asked: "What do you leave out of this figure, that others might count?" },
        },
        example: {
          measurement_function: "parcels that arrived on or before the day first promised, over all parcels sent in the month",
          sources: ["supply-chain/deliveries"],
          boundary: "Parcels the customer collects are left out",
        },
        closes: [3],
      },
      asks({
        from: "13.7.2.2", wants: Partner, subject: "figures-of-others", only_when: "a person says that the business belongs to a group that shares figures, or would join one", due: { in_order: true, by: "person" },
        closes: [5], drawn: ["industry-anatomy.name", "metric.name"], basis: ["industry-anatomy/test-industry", "metric/test-delivered-on-the-day"],
        saying: "each group the business belongs to or could join to see such figures, what it is for, who keeps the contact, and what the business would have to share in return",
        about: "Test value: a test trade group of delivery firms. It shares yearly figures with members, and members give theirs without a name. The founder keeps the contact.",
        asked: "Do you belong to a group whose members share their figures, or would you join one? What would you be willing to show them?",
      }),
      asks({
        from: "13.7.2.2", wants: TrainingPlan, subject: "comparing-with-others", only_when: "a person says that whoever will compare has not done it before", due: { in_order: true, by: "person" }, closes: [7], drawn: ["metric.name", "metric.measurement_function"], basis: ["metric/test-delivered-on-the-day"],
        saying: "who will do the comparing, what they cannot do yet and how they learn it",
        about: "Test value: the founder does it. The first comparison is done together with somebody who has done one before.",
        asked: "Has the person who will compare done this before? If not, who can show them on the first real one?",
      }),
    ],
    reads: [
      {
        record: Metric, for: "what the business measures about itself, which is all it can compare", needed: true,
        missing: { wait: "A figure about others means nothing with none of one's own. It opens once one measure is active." },
        good: { id: "test-delivered-on-the-day", status: "active", name: "Test delivered on the day", information_need: "Test value: do parcels arrive when we said?", kind: "derived", attribute: "parcels that arrive on the day promised", unit: "percent", measurement_function: "parcels that came on time, over parcels sent" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { wait: "There will be no new figure of our own to compare. It opens for a measure still in use." } },
        changed: { mark: "When a measure counts something else than before, the decision is marked, since the source chosen may no longer count the same." },
        taken_back: { go_on: "One measure fewer is compared. The sources and the way of comparing hold for the rest." },
      },
      {
        record: IndustryAnatomy, for: "what kind of business this is, so that it is compared with its own kind", needed: false,
        missing: { go_on: "The options are written for small firms of any kind, and say that no industry was named.", leaves: [
          { write: 0, is: {
            options: ["The yearly survey of small firms by a test trade group, of any kind since no industry was named", "The figures a test statistics office gives by size of firm, for firms of any kind since no industry was named"],
            answer: "The figures a test statistics office gives by size of firm, for firms of any kind since no industry was named",
          } },
          { write: 3, is: { basis: ["metric/test-delivered-on-the-day"] } },
        ] },
        good: { venture: "test-business", id: "test-industry", name: "Test parcel delivery", cells: { regulation: { status: "known", value: "light" } } },
        poor: { when: "nothing about the industry has been filled in", like: { cells: {} }, then: { go_on: "Its name is enough to look for sources with.", leaves: [] } },
        changed: { propose_again: "Another industry has other sources, so the options are written again and the person chooses again." },
        taken_back: { mark: "The decision is marked, since the source may be about a kind of business this is not." },
      },
    ],
    tries: [
      {
        when: "another measure of another industry is compared", reads: { metric: { id: "test-answered-in-a-day" }, "industry-anatomy": { id: "test-other-industry" } },
        leaves: [{ write: 3, is: { basis: ["industry-anatomy/test-other-industry", "metric/test-answered-in-a-day"] } }, { write: 4, is: { basis: ["metric/test-answered-in-a-day"] } }],
      },
      {
        when: "the measure says all of it already", reads: { metric: { sources: ["supply-chain/deliveries"], boundary: "Parcels the customer collects are left out" } },
        leaves: [{ write: 2, not_written: true }],
      },
      { when: "the measure says where it comes from and not what it leaves out", reads: { metric: { sources: ["supply-chain/deliveries"] } }, leaves: [] },
    ],
    left: [],
  },
  "13.7.2.5": {
    leaves: "One decision says whether the business acts on where it has fallen behind and what it gives up for that, and if it does, one proposed project says what must get better, how the work goes today and will go then, and who is affected.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each comparison that shows the business behind",
        fields: {
          id: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the words do we close the gap, the measure compared and the day of the comparison" },
          question: { written: ["benchmark-comparison.metric", "benchmark-comparison.our_value", "benchmark-comparison.median"], saying: "whether to do something about this gap, with both figures in it" },
          options: { written: ["benchmark-comparison.note", "benchmark-comparison.top_quartile", "process.steps", "goal.statement"], saying: "leave it as it is, or each way to catch up, with what the gap costs now and what each way would take. Leaving it is always one of them" },
          answer: { asked: "Will you do something about this now, later or not at all?" },
          reasons: { asked: "Why now? And what will not get done because of it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "do-we-close-the-gap-test-delivered-on-the-day-2025-12-31", question: "85 in 100 of our parcels arrive on the day. Half the firms like us reach 93. Do we do something about it?",
          options: ["Leave it: it costs about four unhappy customers a month", "Change the hour we hand over to the carrier", "Change the carrier"],
          answer: "Change the hour we hand over to the carrier",
          reasons: [
            { claim: "Test value: customers who got a late parcel ordered half as often", kind: "for" },
            { claim: "Test value: the new web page waits a month, since the same person does both", kind: "against" },
          ],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [7],
      },
      {
        record: Project, act: "create", one: "one for each gap the decision says to close",
        only_when: "a person chooses one of the ways to catch up, and not to leave it", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the words close the gap, the measure compared and the day of the comparison" }, name: { asked: "What will you call this change?" },
          purpose: { asked: "What will be better for your customers, or for you?" },
          problem: { written: ["benchmark-comparison.our_value", "benchmark-comparison.median", "benchmark-comparison.as_of", "benchmark-comparison.note"], saying: "how far behind the business is, since when, and what that costs" },
          sponsor: { asked: "Who is the one person who answers for whether it pays off?" },
          benefits: { asked: "What figure would show you that it worked, and by when?" },
          serves: { copied: "goal.id" }, decision: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the id of the decision above" }, status: { set: "proposed" },
        },
        example: {
          id: "close-the-gap-test-delivered-on-the-day-2025-12-31", name: "Hand over to the carrier by noon", purpose: "Test value: parcels arrive on the day we said", problem: "Test value: 85 in 100 arrive on the day, against 93 for firms like us in December. It costs about four customers a month.", sponsor: "test-founder",
          benefits: [{ what: "Parcels arrive on the day promised", metric: "test-delivered-on-the-day", target: 93, for: "customer", due: "2026-04-30" }], serves: ["test-come-back"], decision: "do-we-close-the-gap-test-delivered-on-the-day-2025-12-31", status: "proposed",
        },
        closes: [6, 8],
      },
      {
        record: OrganizationalChange, act: "create", one: "one for each project above, which carries it",
        only_when: "a person chooses one of the ways to catch up, and not to leave it", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the id of the project above" },
          project: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the id of the project above" },
          current_state: { written: ["process.steps", "benchmark-comparison.our_value"], saying: "how the work goes today and what comes of it, or that nobody has written down how it goes" },
          future_state: { written: ["benchmark-comparison.median"], saying: "what is true once the way the person chose above is how the work is done" },
          if_not: { written: ["benchmark-comparison.note"], saying: "what the gap goes on costing when nothing is done" },
          leaves_out: { asked: "What stays as it is, though somebody might expect it to change?" },
          status: { set: "proposed" },
        },
        example: {
          id: "close-the-gap-test-delivered-on-the-day-2025-12-31", project: "close-the-gap-test-delivered-on-the-day-2025-12-31",
          current_state: "Test value: the packer hands the parcels to the carrier when they are ready, and 85 in 100 arrive on the day.",
          future_state: "Test value: every parcel is with the carrier by noon, and 93 in 100 arrive on the day.",
          if_not: "Test value: about four customers a month do not come back.", leaves_out: ["Test value: the carrier stays the same"], status: "proposed",
        },
        closes: [4],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one for each role whose work would change",
        only_when: "a way to catch up is chosen, a process on record says who does the work, and a person says that closing the gap changes their day", due: { in_order: true, by: "person" },
        fields: {
          id: { computed: ["process.owner", "process.steps", "benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the words affected by, the project above and the role" }, name: { written: ["process.owner", "process.steps"], saying: "who does this work, as people in the business would say it" },
          project: { computed: ["benchmark-comparison.metric", "benchmark-comparison.as_of"], by: "the id of the project above" }, interest: { asked: "What gets better for them, and what gets harder?" }, needs: { asked: "What do they have to know or be able to do before it starts?" },
        },
        example: { id: "affected-by-close-the-gap-test-delivered-on-the-day-2025-12-31-test-packer", name: "Test packers", project: "close-the-gap-test-delivered-on-the-day-2025-12-31", interest: "Test value: fewer angry calls, but an earlier start", needs: "Which orders have to be packed before noon, and which can wait" },
        closes: [5],
      },
    ],
    reads: [
      {
        record: BenchmarkComparison, for: "how far behind the business is, and what that is worth", needed: true,
        missing: { wait: "Without a comparison nothing shows that others do better. It opens once 13.7.2.3 has written one." },
        good: {
          id: "test-delivered-on-the-day-2025-12-31", metric: "test-delivered-on-the-day", as_of: "2025-12-31", our_value: 85, unit: "percent", median: 93, top_quartile: 97, our_position: "bottom-quartile", comparable: true, source: "test-statistics",
          note: "Test value: about four customers a month do not come back",
        },
        poor: { when: "the two figures do not count the same thing", like: { comparable: false }, then: { wait: "A gap between two different things is no reason to change. It opens once a figure is found that counts the same." } },
        changed: { go_on: "A comparison is dated and never edited. A new one asks the question again and stands beside this one." },
        taken_back: { mark: "The decision and its project are marked at once, before more is spent on a gap that may not be there." },
      },
      {
        record: Goal, for: "whether catching up serves anything the business is trying to reach", needed: false,
        missing: { go_on: "The project is proposed without a goal, and the options say that catching up may not matter.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month, and no goal says that catching up matters", "Change the hour we hand over to the carrier", "Change the carrier"] } },
          { write: 1, is: {}, without: ["serves"] },
        ] },
        good: { id: "test-come-back", statement: "Test value: 4 in 10 customers order again", kind: "venture", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { go_on: "The options say nobody is after this any more, which speaks for leaving the gap as it is, and the project names no goal.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month, and the goal it would serve was dropped", "Change the hour we hand over to the carrier", "Change the carrier"] } },
          { write: 1, is: {}, without: ["serves"] },
        ] } },
        changed: { mark: "The project is marked when it no longer serves what the business is after." },
        taken_back: { mark: "The project is marked. Its sponsor says whether it is still worth doing for its own sake." },
      },
      {
        record: Process, for: "how the work goes today and whose day a change would touch", needed: false,
        missing: { go_on: "The options say how the work goes is not written down. Nobody is listed as affected, because no record says who does it.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month", "Change the hour we hand over to the carrier, though how the work goes is not written down", "Change the carrier"], answer: "Change the hour we hand over to the carrier, though how the work goes is not written down" } },
          { write: 2, is: { current_state: "Test value: nobody has written down how a parcel is handed over, and 85 in 100 arrive on the day." } },
          { write: 3, not_written: true },
        ] },
        also: [{ id: "test-invoicing", name: "Test invoicing", purpose: "Test value", trigger: "A parcel has arrived", owner: "test-founder", status: "active", steps: [{ id: "send", do: "Send the invoice", by: "test-founder" }] }],
        good: { id: "test-delivery", name: "Test delivery", purpose: "Test value", trigger: "A parcel is packed", owner: "test-packer", status: "active", customers: ["The customer"], steps: [{ id: "hand-over", do: "Hand the parcel to the carrier", by: "test-packer" }] },
        poor: { when: "nobody has written how it is done", like: { steps: [] }, then: { go_on: "The ways to catch up are kept general, and finding out how it is done today is the first of them.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month", "Find out how a parcel is handed over today, and then change what makes it late", "Change the carrier"], answer: "Find out how a parcel is handed over today, and then change what makes it late" } },
          { write: 1, is: { name: "Find what makes parcels late" } },
          { write: 2, is: { current_state: "Test value: nobody has written down how a parcel is handed over, and 85 in 100 arrive on the day.", future_state: "Test value: how a parcel is handed over is written down, what makes it late is changed, and 93 in 100 arrive on the day." } },
          { write: 3, is: { interest: "Test value: fewer angry calls, but somebody watches how they work", needs: "What will be written down about their work, and what for" } },
        ] } },
        changed: { mark: "If the work was changed since the figure was taken, the gap may have closed by itself, so the decision is marked." },
        taken_back: { mark: "The people listed are marked, since they may not be the ones who do this work." },
      },
      {
        record: Metric, for: "which work the figure is about, and which goal it serves", needed: false,
        missing: { go_on: "With more than one process on record nobody can tell which work it is, so it is the same as when none is written down.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month", "Change the hour we hand over to the carrier, though how the work goes is not written down", "Change the carrier"], answer: "Change the hour we hand over to the carrier, though how the work goes is not written down" } },
          { write: 2, is: { current_state: "Test value: nobody has written down how a parcel is handed over, and 85 in 100 arrive on the day." } },
          { write: 3, not_written: true },
        ] },
        good: { id: "test-delivered-on-the-day", status: "active", name: "Test delivered on the day", information_need: "Test value: do parcels arrive when we said?", kind: "derived", attribute: "parcels that arrive on the day promised", unit: "percent", entity: "test-delivery" },
        poor: { when: "it does not say what it is about", like: { entity: undefined }, then: { go_on: "The same as when there is no measure on record.", leaves: [
          { write: 0, is: { options: ["Leave it: it costs about four unhappy customers a month", "Change the hour we hand over to the carrier, though how the work goes is not written down", "Change the carrier"], answer: "Change the hour we hand over to the carrier, though how the work goes is not written down" } },
          { write: 2, is: { current_state: "Test value: nobody has written down how a parcel is handed over, and 85 in 100 arrive on the day." } },
          { write: 3, not_written: true },
        ] } },
        changed: { mark: "When it counts something else, the gap may be one between two different things, so the decision is marked." },
        taken_back: { mark: "The decision is marked, since nobody will see whether the gap closes." },
      },
    ],
    tries: [
      {
        when: "another measure on another day is behind, and another goal is served",
        reads: { "benchmark-comparison": { id: "test-on-time-2025-11-30", metric: "test-on-time", as_of: "2025-11-30" }, goal: { id: "test-keep-customers" }, metric: { id: "test-on-time" } },
        leaves: [
          { write: 0, is: { id: "do-we-close-the-gap-test-on-time-2025-11-30" } },
          { write: 1, is: {
            id: "close-the-gap-test-on-time-2025-11-30", problem: "Test value: 85 in 100 arrive on the day, against 93 for firms like us in November. It costs about four customers a month.",
            benefits: [{ what: "Parcels arrive on the day promised", metric: "test-on-time", target: 93, for: "customer", due: "2026-04-30" }], serves: ["test-keep-customers"], decision: "do-we-close-the-gap-test-on-time-2025-11-30",
          } },
          { write: 2, is: { id: "close-the-gap-test-on-time-2025-11-30", project: "close-the-gap-test-on-time-2025-11-30" } },
          { write: 3, is: { id: "affected-by-close-the-gap-test-on-time-2025-11-30-test-packer", project: "close-the-gap-test-on-time-2025-11-30" } },
        ],
      },
      {
        when: "somebody else does the work", reads: { process: { owner: "test-driver", steps: [{ id: "hand-over", do: "Hand the parcel to the carrier", by: "test-driver" }] } },
        leaves: [{ write: 3, is: { id: "affected-by-close-the-gap-test-delivered-on-the-day-2025-12-31-test-driver", name: "Test drivers" } }],
      },
      {
        when: "the gap costs little, and the person leaves it as it is", reads: { "benchmark-comparison": { note: "Test value: no customer has said a word about it" } },
        leaves: [
          { write: 0, is: {
            options: ["Leave it: no customer has said a word about it", "Change the hour we hand over to the carrier", "Change the carrier"], answer: "Leave it: no customer has said a word about it",
            reasons: [{ claim: "Test value: the new web page is worth more this month", kind: "for" }, { claim: "Test value: firms like us stay ahead", kind: "against" }],
          } },
          { write: 1, not_written: true }, { write: 2, not_written: true }, { write: 3, not_written: true },
        ],
      },
    ],
    left: [
      { contents: [1], why: "Why it cannot wait has no field of its own yet. Until then the reasons of the decision say why now, the project's problem says what is wrong, and the change says what happens if nothing is done." },
      { contents: [2, 3], why: "They stand already and are read here. The comparison is written by 13.7.2.3 and never edited, the goal belongs to strategy, and the project names the goal it serves." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
