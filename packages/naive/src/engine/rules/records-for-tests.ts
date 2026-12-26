// Records drawn by chance, for the tests of the rules, and the same six rules a second time in plain code. All of it is made up.
import type { Links, RecordRow } from "./check.ts";

export const BUSINESSES = 300;
export const LINKS: Links = { "outreach.contact": "contact", "interview.contact": "contact", "interview.came_from": "outreach", "need.narrower_than": "need", "interview_need.interview": "interview", "interview_need.need": "need" };

/** The records of one business. The answers of Apache Jena belong to these draws: a change here asks for new ones (jena/ask.ts). */
export const byChance = (seed: number, big = 1): readonly RecordRow[] => {
  let s = seed * 7919 + 1;
  const pick = (n: number): number => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };
  const one = <A,>(from: readonly A[]): A => from[pick(from.length)]!, many = (n: number): readonly number[] => Array.from({ length: n * big }, (_, i) => i + 1);
  const guests = many(1 + pick(4)), mails = many(pick(5)), talks = many(pick(5)), needs = many(pick(6));
  return [
    ...guests.map((i): RecordRow => ({ type: "contact", id: `p-${i}`, fields: { said_no_at: pick(3) ? null : "2026-12-01T10:00:00Z" } })),
    ...mails.map((i): RecordRow => ({ type: "outreach", id: `o-${i}`, fields: { contact: `p-${one(guests)}`, status: one(["waiting-for-yes", "sending", "sent", "answered", "cancelled"]) } })),
    ...talks.map((i): RecordRow => ({ type: "interview", id: `i-${i}`, fields: { contact: `p-${one(guests)}`, came_from: mails.length > 0 && pick(2) ? `o-${one(mails)}` : null, status: one(["booked", "held", "missed"]), consent_at: pick(2) ? "2026-12-02T10:00:00Z" : null } })),
    ...needs.map((i): RecordRow => ({ type: "need", id: `n-${i}`, fields: { target: i === 1 && pick(2) === 0, narrower_than: pick(2) ? `n-${one(needs)}` : null } })),
    ...(talks.length > 0 && needs.length > 0 ? [...new Set(many(pick(6)).map(() => `i-${one(talks)}/n-${one(needs)}`))].map((id): RecordRow => ({ type: "interview_need", id, fields: { interview: id.split("/")[0]!, need: id.split("/")[1]!, unprompted: pick(2) === 0 } })) : []),
  ];
};

/** What the six rules of interview.ttl should find, worked out in plain code, as `<rule> <record>`. */
export const plainly = (rows: readonly RecordRow[]): readonly string[] => {
  const all = (type: string) => rows.filter((r) => r.type === type), get = (type: string, id: unknown) => rows.find((r) => r.type === type && r.id === id)?.fields;
  const found: string[] = [];
  for (const { id, fields } of all("interview")) {
    if (fields["status"] === "held" && !fields["consent_at"]) found.push(`held-with-consent interview/${id}`);
    if (fields["came_from"] && get("outreach", fields["came_from"])?.["contact"] !== fields["contact"]) found.push(`the-guest-who-was-invited interview/${id}`);
  }
  for (const { id, fields } of all("interview_need")) if (get("interview", fields["interview"])?.["status"] !== "held") found.push(`shown-by-a-held-interview interview_need/${id}`);
  for (const { id, fields } of all("need")) {
    if (fields["target"] && !all("interview_need").some((x) => x.fields["need"] === id && x.fields["unprompted"])) found.push(`the-target-is-shown need/${id}`);
    const seen = new Set<unknown>();
    for (let up = fields["narrower_than"]; up && !seen.has(up); up = get("need", up)?.["narrower_than"] ?? null) {
      if (up === id) { found.push(`no-circle-of-needs need/${id}`); break; }
      seen.add(up);
    }
  }
  for (const { id, fields } of all("contact")) if (fields["said_no_at"] && all("outreach").some((o) => o.fields["contact"] === id && ["waiting-for-yes", "sending"].includes(String(o.fields["status"])))) found.push(`a-no-is-kept contact/${id}`);
  return found.sort();
};
