// The process the tests of a new version beside an approved one use (./beside-test.ts and
// ../../interfaces/tests/beside-on-postgres-test.ts). It asks no model, and every name in it is made up. It sets up a
// project from what a supplier says, a person approves the project, and a request for money is worked out from it. A
// second process has one step, which changes a record it did not make.

import { Project } from "../../records/types/project.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, met, process, task, type Facts, type Rec } from "./program.ts";

export const SUPPLIERS = placeOf(Supplier), PROJECTS = placeOf(Project), REQUESTS = placeOf(Request);
export const SET_UP = "13.2.7.1", APPROVE = "13.2.7.2", ASK = "13.2.7.3";
/** What the supplier says at first. The project takes its purpose from the name and its manager from the note. */
export const boxes: Rec["value"] = { id: "sup-1", name: "TEST Boxes", supplies: ["boxes"], status: "approved", note: "ben" };

const supplier = (f: Facts): Rec["value"] => f.records.get(SUPPLIERS)?.[0]?.value ?? {};

export const settingUp = process({ id: "13.2.7", level: 3 }, {
  maxTries: 1,
  activities: {
    [SET_UP]: activity({ title: "Set the project up", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a purpose", (r) => (r.value["purpose"] ? null : "has none")), tasks: {
      [`${SET_UP}.N1`]: task.code.compute({ title: "Say what it is for", act: create(Project), reads: [Supplier], compute: (f) =>
        [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY for ${String(supplier(f)["name"])}`, sponsor: "ana", manager: String(supplier(f)["note"]), status: "proposed" } }] }),
    } }),
    [APPROVE]: activity({ title: "Approve the project", entry: has(PROJECTS), exit: every(PROJECTS, "is approved", (r) => (r.value["status"] === "active" ? null : "is not approved")), tasks: {
      [`${APPROVE}.N1`]: task.person({ title: "Say yes", act: modify(Project, ["status"]), reads: [Project], asks: { id: "project", text: "Go ahead with this project?" }, confirm: { status: "active" } }),
    } }),
    [ASK]: activity({ title: "Ask for the money", entry: met(APPROVE), exit: every(REQUESTS, "says what for", (r) => (r.value["about"] ? null : "does not")), tasks: {
      [`${ASK}.N1`]: task.code.compute({ title: "Write the request", act: create(Request), reads: [Project], compute: (f) =>
        (f.records.get(PROJECTS) ?? []).map((o) => ({ id: `pay-${o.id}`, value: { id: `pay-${o.id}`, wants: "money", about: String(o.value["purpose"]), from: "13.2.7", status: "requested" } })) }),
    } }),
  },
});

/** One step that changes a field of a record it did not make. */
export const GRADE = "4.2.8.1", grading = process({ id: "4.2.8", level: 3 }, { maxTries: 1, activities: {
  [GRADE]: activity({ title: "Grade the supplier", entry: has(SUPPLIERS), exit: every(SUPPLIERS, "is there", () => null), tasks: {
    [`${GRADE}.N1`]: task.code.compute({ title: "Say what it supplies", act: modify(Supplier, ["note"]), reads: [Supplier], compute: (f) => (f.records.get(SUPPLIERS) ?? []).map((r) => ({ id: r.id, value: { ...r.value, note: `${(r.value["supplies"] as readonly string[]).length} kinds` } })) }),
  } }),
} });

const { [APPROVE]: yes, [SET_UP]: setUp } = settingUp.activities, [name, ask] = Object.entries(yes!.tasks)[0]!;
if (ask.kind !== "person") throw new Error("the project is approved by a person");
/** Sets the project up and asks for it, and a no writes that the project is cancelled. `act` leaves out what the person's task says it changes. */
export const cancelling = (act = true): typeof settingUp => ({ ...settingUp, activities: { [SET_UP]: setUp!, [APPROVE]: { ...yes!, tasks: { [name]: { ...ask, ...(act ? {} : { act: undefined }), reject: () => ({ status: "cancelled" }) } } } } });
