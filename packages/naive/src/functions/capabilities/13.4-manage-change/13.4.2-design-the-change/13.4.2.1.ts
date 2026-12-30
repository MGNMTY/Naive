// capabilities 13.4.2.1 "Assess connection to other initiatives": which other work a change waits on or holds up.
// It does what ./writes.ts says of it.

import { modify } from "../../../../engine/program/acts.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { changes, changeUnderWay, isChange, list, openProjects, show } from "./change.ts";

export const prompts = {
  links: {
    id: "links",
    text: "Compare the change with each other piece of work you are given: their dates, the people who run them, their goals and what each produces. Write under dependencies one link for each piece of work where one side needs something from the other, where both need the same people at the same time, or where their goals pull apart. In on, put the id of the other work. In side, put waits-on when the change needs the other work, and holds-up when the other work needs the change. In needs, say what the one needs from the other. In effect, say what a delay or a clash of goals would do. Judge severity and confidence as low, medium or high, and choose low confidence when the records say little. In action, say what will be done about the link. In link_owner and action_owner, name only people or roles that the records name. Leave out raised and closed, because the dates are filled in for you. Leave out work that has nothing to do with the change, and write no link to an effort that is over: those are listed so that you do not count on them. When a link stands already, write it again only if something about it is different now. When nothing is linked, give an empty list.",
  },
} as const;

type Link = { readonly on: string; readonly side: string; readonly raised?: string; readonly closed?: string };
const links = (r: Rec): readonly Link[] => list<Link>(r, "dependencies");
const sameLink = (a: Link, b: Link): boolean => a.on === b.on && a.side === b.side && a.closed === undefined && b.closed === undefined;
const otherProjects = (f: Facts, change: Rec): readonly Rec[] => openProjects(f).filter((r) => r.id !== change.id);
const isOver = (r: Rec): boolean => r.value["status"] === "dropped" || r.value["status"] === "done";
const efforts = (f: Facts): readonly Rec[] => all(f, StrategicInitiative).filter((r) => !isOver(r));
const otherWork = (f: Facts, change: Rec): readonly Rec[] => [...otherProjects(f, change), ...efforts(f)];
const showEfforts = (rs: readonly Rec[]) => show(rs, "name", "why", "serves", "owner", "starts", "ends", "status");
const COMPARED = ["name", "purpose", "status", "starts", "ends", "deliverables", "manager", "sponsor", "serves"] as const;

export const connections = activity({
  title: "Assess connection to other initiatives",
  entry: changeUnderWay,
  exit: leftBehind("each change lists the goals it is for and the other work it is linked with", [
    { record: Project, which: isChange, fields: ["serves", "dependencies"] },
  ], [StrategicInitiative]),
  tasks: {
    "13.4.2.1.N1": task.worker.generate({
      title: "Compare the change with the other work under way", act: modify(Project, ["dependencies"]), reads: [Project], mayRead: [StrategicInitiative], prompt: prompts.links, fills: ["dependencies"],
      each: (f) => changes(f).filter((c) => otherWork(f, c).length > 0).map((c) => ({
        about: c.id, fixed: { id: c.id },
        inputs: { change: show([c], ...COMPARED, "dependencies"), other_projects: show(otherProjects(f, c), ...COMPARED), larger_efforts: showEfforts(efforts(f)), efforts_that_are_over: showEfforts(all(f, StrategicInitiative).filter(isOver)) },
      })),
      refuse: (d, f) => {
        const change = changes(f).find((c) => c.id === d.id), known = change ? [...otherWork(f, change).map((r) => r.id), ...links(change).map((l) => l.on)] : [];
        const stranger = links(d).find((l) => !known.includes(l.on));
        return stranger ? `${stranger.on} is not the id of any work you were given`
          : links(d).some((l) => l.closed !== undefined) ? "a link is closed by the one who answers for it, so leave closed out" : null;
      },
      // A link keeps the day it was first seen, and one that nobody wrote again stays as it is.
      finish: (d, f) => {
        const before = changes(f).filter((c) => c.id === d.id).flatMap(links);
        const now = links(d).map((l) => ({ ...l, raised: before.find((b) => sameLink(b, l))?.raised ?? f.today }));
        return { ...d, value: { ...d.value, dependencies: [...now, ...before.filter((b) => !now.some((l) => sameLink(b, l)))] } };
      },
    }),
    "13.4.2.1.N2": task.code.compute({
      title: "Say that no other work is under way", act: modify(Project, ["dependencies"]), reads: [Project], mayRead: [StrategicInitiative],
      compute: (f) => changes(f).filter((c) => c.value["dependencies"] === undefined && !otherWork(f, c).length).map((c) => ({ id: c.id, value: { ...c.value, dependencies: [] } })),
    }),
    "13.4.2.1.N3": task.person({
      title: "Say which goals the change is for", act: modify(Project, ["serves"]), reads: [Project],
      asks: { id: "goals", text: "Which of our goals is this change for? Name each goal by its id." }, only: isChange, fill: ["serves"], confirm: {},
    }),
  },
});

