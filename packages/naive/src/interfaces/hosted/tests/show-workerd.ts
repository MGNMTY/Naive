// Plays a founder's first minutes against the hosted box in Cloudflare's own runtime on this machine, and writes down what
// was sent, what came back, what is stored and how long each step took. Everyone in it is invented.
//
//   node packages/naive/src/interfaces/hosted/tests/show-workerd.ts <a folder where wrangler is installed> > transcript.txt
import type { Envelope } from "../../../../../kernel/src/ports/timeline.ts";
import { foundBusiness, newBoxId } from "../acts.ts";
import { businessOf, change, INES, LANTERN, linesIn, now, renamed, signer, spaceOf, visitor } from "./lab.ts";
import { workerdLab } from "./workerd-lab.ts";

const tools = process.argv[2];
if (tools === undefined) throw new Error("name a folder where wrangler is installed");
const lab = await workerdLab(tools), who = visitor(lab), ines = signer(), stranger = signer();

const say = (text = "") => console.log(text), part = (title: string) => say(`\n== ${title}\n`);
/** JSON for a reader: long encoded text is cut, and says how long it was. */
const short = (value: unknown): string => JSON.stringify(value, (_k, v) => (typeof v === "string" && /^[A-Za-z0-9+/=]{90,}$/.test(v) ? `${v.slice(0, 48)}... (${v.length} characters)` : v), 2);
const asRead = (text: string): unknown => {
  const line = JSON.parse(text);
  return { ...line, envelope: { ...line.envelope, payload: JSON.parse(line.envelope.payload) } };
};
const told = (what: string, answer: { status: number; body: unknown }) => { say(`${what}\n  -> ${answer.status} ${short(answer.body).replaceAll("\n", "\n  ")}`); return answer; };
const sent = (box: string, act: Envelope) => { say(`POST /b/${box}/acts\n${short(asRead(JSON.stringify({ envelope: act })))}`); };

part("1. A founder's own space");
const space = await spaceOf(who, ines);
sent(space.box, space.act);
told("the receipt", space.answer);
told(`GET /b/${space.box}/records/founder-private/${ines.person}`, await who.read(space.box, `records/founder-private/${ines.person}`, ines));

part("2. Their organization, in a box of its own");
const org = await businessOf(who, ines);
sent(org.box, org.act);
told("the receipt", org.answer);
const venture = told(`GET /b/${org.box}/records/venture/${org.box}`, await who.read(org.box, `records/venture/${org.box}`, ines)).body as { record: { seen: number } };
const rename = renamed(org.box, ines, "Lantern Orchard Studio", venture.record.seen);
told("POST the business's new name", await who.act(org.box, rename));
told(`GET /b/${org.box}/records/venture`, await who.read(org.box, "records/venture", ines));

part("3. What is refused");
const elsewhere = newBoxId("eu");
told("the same act sent again: the same receipt, and no second line", await who.act(org.box, rename));
told("a change made from what the record said before", await who.act(org.box, renamed(org.box, ines, "Older", 1)));
told("a signature that is not the signer's", await who.act(org.box, { ...renamed(org.box, ines, "Forged", 2), signature: renamed(org.box, { ...stranger, person: ines.person }, "Forged", 2).signature }));
told("an act signed for the founder's space, sent to the business", await who.act(org.box, renamed(space.box, ines, "Elsewhere", 1)));
told("an act by someone who is not in the business", await who.act(org.box, renamed(org.box, stranger, "Mine now", 2)));
told("a read by someone who is not in the business", await who.read(org.box, "records/venture", stranger));
told("a read that names nobody", await who.unnamed(org.box, "records/venture"));
told("a read from a browser with no account", await lab.send("GET", `/b/${org.box}/records/venture`, {}));
told("a box nobody founded", await who.read(elsewhere, "records/venture", ines));
told("a founding whose country is no country code", await who.act(elsewhere, foundBusiness(elsewhere, ines, { ...LANTERN, country: "Portugal" }, now())));
say(`\nstored for ${elsewhere} after both: ${JSON.stringify(await lab.stored(elsewhere))}`);

part("4. What is stored for the business");
const stored = await lab.stored(org.box);
say("In R2:");
for (const [name, text] of Object.entries(stored.objects)) say(`  ${name}  ${text.length} bytes`);
say(`\nThe second one:\n${short(asRead(Object.values(stored.objects)[1]!))}`);
say("\nIn Workers KV:");
for (const [name, text] of Object.entries(stored.keys)) say(`  ${name}  ${text}`);
say("\nIn the object's own database:");
for (const [name, rows] of Object.entries(stored.tables)) say(`  ${name}  ${rows.length} rows`);
const everything = JSON.stringify([stored, await lab.stored(space.box)]);
say(`\nWords looked for in all of it, and how often each was found: ${[...INES.name.split(" "), INES.time_zone, ...LANTERN.name.split(" "), "Studio"].map((w) => `${w} ${everything.split(w).length - 1}`).join(", ")}`);

part("5. What it survives");
const name = async (when: string) => { const { status, body } = await who.read(org.box, "records/venture", ines); say(`${when}: ${status} ${body.records?.[0]?.value.name ?? body.refused}`); };
await lab.control(org.box, { end: true }); await name("the object ended");
await lab.restart(); await name("the runtime stopped and started again");
await lab.control(org.box, { empty: true }); await name("its database lost, taken back from R2");
await lab.control(org.box, { r2: "down" });
const waits = renamed(org.box, ines, "Lantern Orchard Press", 2);
told("an act while R2 does not answer", await who.act(org.box, waits));
await name("what a reader is told meanwhile");
await lab.control(org.box, { r2: "up" });
told("the same act sent again when R2 answers", await who.act(org.box, waits));
await name("what a reader is told now");

part("6. How long it takes on this machine");
const median = (all: readonly number[]) => [...all].sort((a, b) => a - b)[all.length >> 1]!, ms = (n: number) => `${n.toFixed(1)} ms`;
const took = async (run: () => Promise<{ status: number }>): Promise<number> => {
  const from = performance.now(), { status } = await run(), to = performance.now();
  if (status !== 200) throw new Error(`it answered ${status}`);
  return to - from;
};
const many = async (times: number, run: (i: number) => Promise<{ status: number }>) => { const all: number[] = []; for (let i = 0; i < times; i++) all.push(await took(() => run(i))); return all; };
const big = await businessOf(who, ines);
let seen = 1, person = 1000;
/** The next line of the business's own record, which is the one with the most lines. */
const rewrite = () => { const act = renamed(big.box, ines, `Name ${seen}`, seen); seen++; return who.act(big.box, act); };
const add = () => { const id = `p-other${++person}`; return who.act(big.box, change(big.box, ines, { node: `founder/${id}`, seen: 0, set: { id, name: "Another", role: "co-founder", joined: null } })); };
const readShort = () => who.read(big.box, `records/founder/${ines.person}`, ines), readLong = () => who.read(big.box, `records/venture/${big.box}`, ines);
const spread = (what: string, all: readonly number[]) => say(`${what}: median ${ms(median(all))}, slowest ${ms(Math.max(...all))}, of ${all.length}`);
spread("the way there and back alone: a request the front refuses", await many(40, async () => ({ status: (await lab.send("GET", `/b/${big.box}/records/venture`, {})).status === 401 ? 200 : 0 })));
await many(10, rewrite);
spread("one write to its receipt, a box of 11 to 51 lines", await many(40, add));
spread("one read, the same box", await many(40, readShort));
await many(1000 - linesIn(await lab.stored(big.box)).held, rewrite);
const { shipped, held } = linesIn(await lab.stored(big.box));
say(`the box now holds ${held} lines, ${shipped} of them in R2, and ${seen} of them are of its own record`);
const woken: number[] = [], back: number[] = [];
for (let i = 0; i < 7; i++) { await lab.control(big.box, { end: true }); woken.push(await took(readShort)); }
for (let i = 0; i < 7; i++) { await lab.control(big.box, { empty: true }); back.push(await took(readShort)); }
spread("waking with 1,000 lines, its database there, to the first answer", woken);
spread("waking with 1,000 lines, its database lost, all taken back from R2, to the first answer", back);
spread("one read, 1,000 lines, a record of one line", await many(40, readShort));
spread("one write to its receipt, 1,000 lines, a new record", await many(40, add));
spread("one read, 1,000 lines, the record most of them are of", await many(40, readLong));
spread("one write to its receipt, 1,000 lines, the record most of them are of", await many(40, rewrite));
await lab.close();
process.exit(0);
