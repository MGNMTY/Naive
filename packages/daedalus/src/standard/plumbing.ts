// Finds a piece of plumbing where the code defines it (./shape.ts, `Part`; EE-556). A line that only mentions a name,
// in a comment or a query, does not count, so a part that was taken out of the code is missing at once.
//
// What counts as the definition, by the file it is in:
//   .sql   table: `create table`; column: `table.column`, in `create table` or `alter table ... add`; guard: an index, a
//          constraint, a trigger or a policy, alone or as `table.guard`; function: `create function`; type: `create type`
//          or `create domain`; error: the code in a `refuse(...)` or `raise`; message: any other quoted word.
//   .ts    function: a function, a method or a `const`; type: a class, an interface or a type; error: a class or a quoted
//          word; message: a quoted word.
//   .json  type and column: a path of keys, such as `properties.consent_at`.
// An error or a message may say which function holds it, as `function.code`. Nothing is found in any other file.
import ts from "typescript";
import type { Part } from "./shape.ts";

/**
 * Every place the text defines the part, each by the name that tells it from the others. None means the part is not
 * there, and more than one means its name does not say which is meant. Pure.
 */
export function definitionsOf(_part: Pick<Part, "kind" | "file" | "name">, _text: string): readonly string[] {
  void ts;
  return [];
}

/** The names of the tests a test file runs, with `…` where a name is worked out as it runs. Skipped ones are left out. Pure. */
export function testsIn(_file: string, _text: string): readonly string[] {
  return [];
}
