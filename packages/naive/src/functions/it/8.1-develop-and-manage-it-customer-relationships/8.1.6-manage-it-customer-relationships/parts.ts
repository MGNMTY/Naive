// What 8.1.6's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_1_6_1, E8_1_6_2, E8_1_6_4, E8_1_6_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { AIM, builtFrom, every, inUse, isNeedOfIt, isWorkOnIt, letsIn, ownFirst, said, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

export const standingTalk: readonly [Writing, How] = [specOf(writing, E8_1_6_1), {
  title: "Establish relationship management mechanisms",
  parts: {
    [Process.id]: {
      prompt: "Ask for a written way for IT and the groups that use its services to talk regularly, about what each group plans and what gets in its way. Name the groups in the inputs, and say which of them ask for the most. Leave out how a call for help is handled and how a problem is passed up, which are described on their own.",
      items: (read) => {
        // Where the founder is the only one who uses a service, there are no two sides to bring together.
        const services = read(Service).filter((s) => inUse(s) && said(s, "user_groups[]").some((g) => g !== "founder"));
        const asks = read(ServiceRequest).filter((r) => stands(r) && said(r, "requested_by").length > 0);
        return services.length ? [{ about: "talks-between-it-and-the-groups-that-use-it", from: [[Service, services], [ServiceRequest, asks]] }] : [];
      },
    },
  },
}];

export const needsOfGroups: readonly [Writing, How] = [specOf(writing, E8_1_6_2), {
  title: "Understand IT customer strategy",
  parts: {
    [Requirement.id]: {
      named: ["systems-for-group-goal-"],
      prompt: "A group in the business has set itself the aim in the inputs. Work out the one thing that must be true of the systems for the group to reach it. Use the work it has in hand where there is any. Say what must hold, and never which system to buy. In constrains, IT is written as it, and any other function by its own id.",
      // What IT aims for itself comes from the needs of the others, so it raises none of its own.
      items: (read, f) => read(Goal).filter((g) => stands(g) && !g.id.startsWith(AIM)).map((g): Item => ({
        about: `systems-for-group-goal-${g.id}`,
        from: [[Goal, [g]], [StrategicInitiative, read(StrategicInitiative).filter((m) => stands(m) && said(m, "serves[]").length > 0 && letsIn(said(m, "serves[]"), g, every(f, Goal)))]],
      })),
      question: "Who leads this group, or whom do they name to answer for this need?",
    },
  },
}];

/** The readers who are inside the business. */
const INSIDE: readonly string[] = ["founder", "team", "employee"];

export const briefings: readonly [Writing, How] = [specOf(writing, E8_1_6_4), {
  title: "Communicate IT capabilities",
  parts: {
    [Artifact.id]: {
      named: ["it-briefing-"],
      prompt: "Prepare this month's short briefing for the business's own people: what the services let them do, where to go for help, what IT is trying to do and what is coming. Name the month in the title. Leave out an aim that is not about the systems. Promise no day a project does not give, and write nothing for people outside the business.",
      items: (read, f) => {
        const services = read(Service).filter(inUse);
        // It goes out once somebody besides the founder is there to read it. The groups of a service for customers are no readers.
        const readers = services.filter((s) => !said(s, "kind").includes("customer-facing")).map((s) => said(s, "user_groups[]"));
        if (!readers.some((groups) => !groups.length || groups.some((g) => g !== "founder"))) return [];
        const goals = ownFirst(read(Goal).filter(stands), AIM), projects = read(Project).filter(isWorkOnIt);
        return [{ about: `it-briefing-${f.today.slice(0, 7)}`, from: [[Service, services], [Goal, goals], [Project, projects]], settled: { function: "it", built_from: builtFrom([[Service, services], [Goal, goals], [Project, projects]]) } }];
      },
      question: "Have you read this briefing, and may it go out to the team?",
      refuse: (d) => { const out = ((d["audience"] ?? []) as readonly string[]).filter((x) => !INSIDE.includes(x)); return out.length ? `audience names ${out.join(", ")}, and this briefing is only for ${INSIDE.join(", ")}` : null; },
    },
  },
}];

export const ranked: readonly [Writing, How] = [specOf(writing, E8_1_6_5), {
  title: "Manage IT requirements",
  parts: {
    [Requirement.id]: {
      prompt: "Say how anyone will settle that this requirement is met: by a check run by code, by a piece of evidence or by a person. Choose a check only where a system in the inputs can run it. A system with no known limit proves nothing about size.",
      items: (read, f) => read(Requirement).filter(isNeedOfIt).flatMap((r): readonly Item[] => {
        const goals = read(Goal).filter((g) => stands(g) && letsIn(said(r, "derives_from[]"), g, every(f, Goal))), says = r.value["verified_by"];
        // What its writer already said about how it is tested stays as it is.
        return goals.length ? [{ about: r.id, from: [[Requirement, [r]], [Goal, goals], [ConfigurationItem, read(ConfigurationItem).filter(inUse)]], ...(said(r, "verified_by.kind").length ? { settled: { verified_by: says } } : {}) }] : [];
      }),
      question: "By which stage of the business does this have to hold, how much does it count against the others, and which check, evidence or person will show that it is met?",
    },
  },
}];
