// Tests of finding a piece of plumbing where the code defines it (./plumbing.ts, EE-556).
//   node packages/daedalus/src/standard/plumbing-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { definitionsOf, testsIn } from "./plumbing.ts";
import type { Part } from "./shape.ts";

const SQL = `
-- create table ghost (id text); refuse('ghost', 'x')
create table contact (business text not null, id text not null check (id ~ '^p-[0-9]+$'), -- a code, never a name
  said_no_at timestamptz, primary key (business, id), constraint a_code check (id <> ''));
create table if not exists outreach (id text, kind text check (kind in ('invite', 'remind')), contact text);
alter table outreach add column reply_to text;
create unique index one_invitation on outreach (contact) where kind = 'invite';
create type mood as enum ('good');
create function still_welcome() returns trigger language plpgsql as $$
  begin -- it's checked twice; on purpose
    if new.contact is null then perform refuse('no-record', 'nobody'); end if;
    perform refuse('said-no', format('%s said no', new.contact));
  end
$$;
create or replace function address_for(oid text) returns text language plpgsql as $$
  begin perform refuse('said-no', 'x'); perform set_config('naive.calling', '', true); end
$$;
create trigger welcome before insert on outreach for each row execute function still_welcome();
create policy reads on contact for select using (true);
create policy reads on outreach for select using (true);
`;
const TS = `
// export function ghost() {}
export class Refused extends Error {}
export interface Mail { readonly to: string }
export type Mood = "good";
export const Mood = 1;
export const send = () => { step("mail-send"); };
export function read(kind: string): void;
export function read(kind: unknown): void { step("mail-send"); step("mail-read"); }
const port = { look() { return /'/.test("x") ? "looked" : \`never\`; } };
`;
const sql = (kind: Part["kind"], name: string) => definitionsOf({ kind, file: "a/tables.sql", name }, SQL).length;
const code = (kind: Part["kind"], name: string) => definitionsOf({ kind, file: "a/mail.ts", name }, TS).length;

test("a table, a column, a guard, a function and a type are found where SQL creates them", () => {
  assert.deepEqual([sql("table", "contact"), sql("table", "outreach"), sql("type", "mood"), sql("function", "still_welcome"), sql("function", "address_for")], [1, 1, 1, 1, 1]);
  assert.deepEqual([sql("column", "contact.said_no_at"), sql("column", "outreach.kind"), sql("column", "outreach.reply_to")], [1, 1, 1]);
  assert.deepEqual([sql("guard", "one_invitation"), sql("guard", "welcome"), sql("guard", "outreach.welcome"), sql("guard", "contact.a_code")], [1, 1, 1, 1]);
});

test("a name in a comment, a query or a body is not a definition", () => {
  assert.deepEqual([sql("table", "ghost"), sql("error", "ghost"), code("function", "ghost")], [0, 0, 0]);
  assert.equal(sql("column", "contact.primary"), 0);
  assert.equal(sql("column", "outreach.said_no_at"), 0);
  assert.equal(sql("function", "refuse"), 0);
  assert.equal(sql("error", "invite"), 0);
});

test("a name that fits two places does not say which, until it names the one it is in", () => {
  assert.equal(sql("error", "said-no"), 2);
  assert.deepEqual([sql("error", "still_welcome.said-no"), sql("error", "address_for.said-no"), sql("error", "no-record")], [1, 1, 1]);
  assert.equal(sql("guard", "reads"), 2);
  assert.equal(sql("guard", "contact.reads"), 1);
  assert.equal(code("message", "mail-send"), 2);
  assert.equal(code("message", "send.mail-send"), 1);
});

test("a message is a quoted word", () => assert.deepEqual([sql("message", "remind"), sql("message", "address_for.naive.calling"), code("message", "mail-read"), code("message", "looked")], [1, 1, 1, 1]));

test("TypeScript gives a function, a type and an error, and an overload is one function", () => {
  assert.deepEqual([code("function", "send"), code("function", "read"), code("function", "look"), code("type", "Mail"), code("type", "Mood"), code("error", "Refused")], [1, 1, 1, 1, 1, 1]);
  assert.equal(code("table", "Mail"), 0);
});

test("a JSON schema gives a path of keys, and no other file gives anything", () => {
  const schema = JSON.stringify({ properties: { consent_at: { type: "string" } } });
  const json = (name: string) => definitionsOf({ kind: "column", file: "interview.schema.json", name }, schema).length;
  assert.deepEqual([json("properties.consent_at"), json("properties.gone")], [1, 0]);
  assert.equal(definitionsOf({ kind: "table", file: "notes.md", name: "contact" }, SQL).length, 0);
  assert.equal(definitionsOf({ kind: "type", file: "broken.json", name: "a" }, "{").length, 0);
});

test("a test is found through a helper that names it with its own argument, and a helper that names it itself is one test", () => {
  const file = `const on = (name: string, body: () => void) => test(name, async () => { body(); });
    function twice(label: string) { test(label, () => {}); }
    const fixed = (n: number) => test("always this", () => {});
    const other = (name: string) => console.log(name);
    on("one mail leaves", () => {}); twice("two leave"); fixed(1); other("no test");`;
  assert.deepEqual([...testsIn("a-test.ts", file)].sort(), ["always this", "one mail leaves", "two leave"]);
});

test("a name that is one definition's whole name is that one, though something inside another has it too", () => {
  const file = 'class Lost extends Tagged("Lost")<{}> {} const read = () => { if (e._tag === "Lost") throw new Lost(); };';
  assert.deepEqual(definitionsOf({ kind: "error", file: "port.ts", name: "Lost" }, file), ["Lost"]);
  assert.deepEqual(definitionsOf({ kind: "error", file: "port.ts", name: "Lost" }, file.replace("class Lost", "class Gone")), ["Gone.Lost", "read.Lost"]);
});
