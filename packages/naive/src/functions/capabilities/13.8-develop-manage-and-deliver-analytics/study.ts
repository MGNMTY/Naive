// What the programs of 13.8 read alike: which projects are studies, and which claims, plans and data models still stand.

import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Guard, Rec } from "../../../engine/program/program.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { all } from "../activity-parts.ts";

/** Records as a worker is shown them: the id and the named fields that are filled. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** A field that is a list, or an empty one when it is not filled. Pure. */
export const list = (r: Rec, field: string): readonly unknown[] => { const v = r.value[field]; return Array.isArray(v) ? v : []; };

const inStatus = (...states: readonly string[]) => (r: Rec): boolean => states.includes(String(r.value["status"]));
const parted = (rs: readonly Rec[], gone: (_r: Rec) => boolean) => ({ standing: rs.filter((r) => !gone(r)), gone: rs.filter(gone) });

/** The studies under way: a project that is active and whose result is written for a decision. Pure. */
export const studies = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.value["status"] === "active" && list(r, "informs").length > 0);
/** The claims that still stand, and the ones that were refuted, replaced or withdrawn. Pure. */
export const claims = (f: Facts) => parted(all(f, Bet), inStatus("refuted", "superseded", "withdrawn"));
/** The test plans that still stand, and the ones that were replaced or withdrawn. Pure. */
export const plans = (f: Facts) => parted(all(f, PreRegistration), inStatus("superseded", "withdrawn"));
/** The data models in use or being written, and the ones that were replaced or retired. Pure. */
export const models = (f: Facts) => parted(all(f, VentureDataModel), inStatus("superseded", "retired"));

/** Holds once one study passes `ready`, which `says` puts in words. */
export const aStudy = (says: string, ready: (_r: Rec) => boolean = () => true): Guard => ({
  says: `${placeOf(Project)} holds a project that is active and names the decision its answer is for${says}`, reads: [placeOf(Project)], holds: (f) => studies(f).some(ready),
});

/** The two answers a review of a data model can have, in the words the decision is written with. */
export const ACCEPT = "Accept the model", SEND_BACK = "Send it back";
/** How the decision on whether a data model is accepted begins its name (13.8.8). */
export const ACCEPTED = "model-accepted";
/** The file a data model is kept in, which is how a decision names it. Pure. */
export const modelFile = (model: Rec): string => (filesOf(VentureDataModel)[0] ?? `${placeOf(VentureDataModel)}/*.json`).replace("*", model.id);
/** What a model that was reviewed is named by on the decision. Pure. */
export const reviewed = (d: Rec): string | null => {
  const at = d.value["decides"] as { readonly record?: unknown; readonly path?: unknown } | undefined;
  return at?.record === VentureDataModel.id && typeof at.path === "string" ? at.path : null;
};
/** Whether a decision settled a review of a data model with this answer. Pure. */
export const settledWith = (d: Rec, answer: string): boolean => d.value["status"] === "decided" && d.value["answer"] === answer && reviewed(d) !== null;
