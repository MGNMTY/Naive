// The shape of one record type this function asks for before the type exists. Each type is a file of this folder. A file
// name that ends in -test is kept for tests, so two of them end in -testing. ./index.ts lists the types with the drafts that
// were turned down, the ones other functions own and the choices a person makes.
//
// A record is a fact the business asserts. What can be worked out from records already held is named in `computed`, and a
// paper drawn from records gets no type.
import type { ElementId } from "../../../core/element-id.ts";

/** What one field holds: a plain value, the id of another record, or one of a fixed set of words. */
export type Kind = "text" | "texts" | "day" | "moment" | "number" | "money" | "yes-no"
  | { readonly id: string } | { readonly ids: string } | { readonly one_of: readonly [string, ...string[]] };

/** One content of the document control register, by its activity and its place in that activity's list, counted from 0. */
export type Content = { readonly activity: ElementId; readonly at: number };

export type AskedFor = {
  readonly type: string;
  /** What one record of it asserts, in a sentence. */
  readonly fact: string;
  /** `master` lives on and changes, `transactional` happened once or opens and closes, `reference` is what others are held to. */
  readonly class: "master" | "transactional" | "reference";
  readonly why_class: string;
  /** The activities that write it, the one it is born in first. Each names it among its outputs. */
  readonly writers: readonly [ElementId, ...ElementId[]];
  readonly lifecycle: "document" | "case" | "register" | "request" | "run" | "program" | null;
  readonly folder: string;
  /** The outside source the fields rest on. */
  readonly standard: string;
  readonly required: readonly [string, ...string[]];
  /** What each entry of a list, or a part of a record, can't do without once it is there. Every other field inside one may be left out. */
  readonly required_inside?: readonly [string, ...string[]];
  readonly fields: Readonly<Record<string, readonly [Kind, string]>>;
  /** Fields that say what a person did. The built field carries `x-person-act`, so the router holds a record in which an agent fills one (EE-683). */
  readonly person_acts?: readonly [string, ...string[]];
  /** Contents of the register that a field holds once the type exists. */
  readonly holds: readonly (Content & { readonly fields: readonly [string, ...string[]] })[];
  /** What the draft of 2026-12-23 stored and this does not, by field, and where the answer comes from instead. */
  readonly computed: Readonly<Record<string, string>>;
  /** The nearest types that exist today, and what none of them can say. */
  readonly not_instead: Readonly<Record<string, string>>;
  /** What the writer does about what it needs when that is missing, not good enough, changed later or taken back. */
  readonly inputs: { readonly missing: string; readonly poor: string; readonly changed: string; readonly taken_back: string };
};

/** A drafted type that gets no record type, and what holds its contents instead. */
export type Refused = {
  readonly type: string;
  readonly why: string;
  /** Where each content goes: fields that exist today, or one to add to a type that exists. */
  readonly contents: readonly (Content & { readonly goes_to: string })[];
};

/** One content that goes to a type that exists, though the type it waited for passed. */
export type Moved = Content & { readonly waited_for: string; readonly why: string; readonly goes_to: string };

/** Contents that wait for a type another function's draft owns. That function decides it. */
export type OwnedElsewhere = { readonly type: string; readonly owner: string; readonly contents: readonly Content[] };

/** A real choice between two ways, which a person makes. Nothing is built either way before that. */
export type Choice = {
  readonly question: string;
  readonly ways: readonly [string, string];
  readonly recommended: 0 | 1;
  readonly why: string;
  readonly contents: readonly Content[];
};
