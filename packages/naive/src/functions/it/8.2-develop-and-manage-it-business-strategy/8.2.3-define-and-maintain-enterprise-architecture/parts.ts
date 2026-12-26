// What 8.2.3's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_2_3_2, E8_2_3_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights";
const rules = (read: Read): Item["from"][number] => [ArchitecturePrinciple, read(ArchitecturePrinciple)];

export const reviews: readonly [Writing, How] = [specOf(writing, E8_2_3_2), {
  title: "Establish and operate enterprise architecture governance",
  parts: {
    [DecisionRights.id]: {
      prompt: "The business keeps one list of who may decide what. Add to it one kind of decision for each kind of purchase or new system that has to be looked at before it goes ahead, judged by the building rules in the inputs. Do not add deployments, which are settled elsewhere.",
      items: (read) => [{ about: RIGHTS, from: [rules(read), [DecisionRights, read(DecisionRights)]] }],
      question: "Which purchases and system changes need a look before they go ahead, when may one go straight ahead, and who has the last word on each?",
    },
    process: {
      prompt: "Ask for a written way to review a purchase or a system change against the building rules in the inputs.",
      items: (read) => [{ about: "review-of-system-changes", from: [rules(read), [DecisionRights, read(DecisionRights)]] }],
    },
    [DecisionRecord.id]: {
      prompt: "Somebody asked to buy or change something. Set out the question a reviewer answers: may it go ahead as it is described? Say which building rules it keeps and which it breaks. Do not answer the question.",
      // A request that says too little goes back to whoever made it, so no review of it begins.
      items: (read) => read(ChangeRequest).filter((r) => ["description", "reason", "configuration_items"].every((p) => valuesAt(r.value, p).some((v) => v !== "" && v !== null))).map((r) => ({ about: `review-of-${r.id}`, from: [[ChangeRequest, [r]], rules(read), [DecisionRights, read(DecisionRights)]] })),
      question: "May this go ahead as it is described? If only on conditions, write them out.",
      yes: () => ({ status: "decided" }),
    },
  },
}];

export const adviceOnProjects: readonly [Writing, How] = [specOf(writing, E8_2_3_4), {
  title: "Provide input to definition and prioritization of IT projects",
  parts: {
    [DecisionRecord.id]: {
      prompt: "A person still has to decide whether and how a project starts. For each building rule, say whether the project keeps it. Suggest what should change before it starts, such as using a system the business already runs. Do not answer the question for them.",
      items: (read) => {
        const projects = read(Project);
        return read(DecisionRecord).flatMap((d): readonly Item[] => {
          // A question about something else gets no advice. One that names its project is about that one, and one that names none is held against every project put forward.
          const kinds = valuesAt(d.value, "decides.record"), files = valuesAt(d.value, "decides.path").map(String);
          if (kinds.length && !kinds.includes(Project.id)) return [];
          const about = files.length ? projects.filter((p) => files.some((x) => x.split("/").at(-1)?.split(".")[0] === p.id)) : projects;
          return about.length ? [{ about: d.id, from: [[DecisionRecord, [d]], [Project, about], rules(read), [ConfigurationItem, read(ConfigurationItem)]] }] : [];
        });
      },
      question: "What goes wrong if the project starts as it stands?",
    },
  },
}];
