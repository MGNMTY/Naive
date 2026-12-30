// 3.4.2.2: what the one question on the partner program rests on, and what is wrong with a draft of it.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { citing, ours } from "../../../reasons-and-choices.ts";
import { all, fileOf } from "../../../what-a-run-reads.ts";
import { names, says } from "../../../what-a-text-says.ts";
import { citedWrongly, firstOf, poorSet } from "../../what-is-wrong-with-a-draft.ts";

export const PROGRAM = "alliance-program";
export const programQuestion = "How should the business choose the partners who sell for it, and work with them?";

/** The channels that reach buyers through a partner. */
export const partnerChannels = (f: Facts): readonly Channel[] => all(f, Channel).filter((c) => c.kind === "partner" && c.status !== "retired");
/** The segments the business pursues that say how their buyers buy. */
const segments = (f: Facts): readonly Segment[] => all(f, Segment).filter((s) => s.status !== "retired" && (s.profile?.buying_behaviour?.length ?? 0) > 0);
const canBeSent = (p: Product): boolean => p.status !== "idea" && p.status !== "retired";

/** All the worker is shown: the partner channels, who buys and how, and what a partner could be sent, each with the file to cite. */
export const programInputs = (f: Facts): Readonly<Record<string, unknown>> => ({
  channels: partnerChannels(f).map((c) => ({ cite: fileOf(Channel, c.id), name: c.name, role: c.role, intermediaries: c.intermediaries ?? [] })),
  segments: segments(f).map((s) => ({ cite: fileOf(Segment, s.id), name: s.name, buying_behaviour: s.profile?.buying_behaviour })),
  products: all(f, Product).filter(canBeSent).map((p) => ({ name: p.name, description: p.description })),
});

/** What the reasons say of one partner channel against what its record says: who is in it, and what work they do. */
const channelUnsaid = (d: DecisionRecord, c: Channel): string | null => {
  const claims = citing(d.reasons, fileOf(Channel, c.id)).map((r) => r.claim).join(" "), inIt = c.intermediaries ?? [];
  if (!claims) return null;
  return firstOf(inIt.flatMap((i) => [
    i.name !== undefined && !says(claims, i.name) && `no reason names ${i.name}, who is in the channel ${c.name}`,
    ...(i.does ?? []).map((w) => !names(claims.toLowerCase(), w) && `no reason says that the channel ${c.name} has a partner that ${w}`),
  ]));
};

/** What is wrong with the choices and reasons, by the records as they are now, or null. */
export const programProblem = (d: DecisionRecord, f: Facts): string | null => {
  const products = all(f, Product), sent = products.filter(canBeSent), words = ours(d).map((c) => `${c.label} ${c.why ?? ""}`).join(" ");
  const gone = products.filter((p) => !canBeSent(p) && says(words, p.name) && !sent.some((s) => says(s.name, p.name)));
  return firstOf([
    poorSet(d),
    gone.length > 0 && `a choice names ${gone.map((p) => p.name).join(", ")}, which no partner can be sent`,
    sent.length > 0 && !sent.some((p) => says(words, p.name)) && `no choice names a product a partner could be sent: ${sent.map((p) => p.name).join(", ")}`,
    citedWrongly(d, [...segments(f).map((s) => fileOf(Segment, s.id)), ...partnerChannels(f).map((c) => fileOf(Channel, c.id))]),
    ...segments(f).map((s) => {
      const claims = citing(d.reasons, fileOf(Segment, s.id)).map((r) => r.claim).join(" ");
      return claims !== "" && !(says(claims, s.name) && s.profile?.buying_behaviour?.some((b) => says(claims, b))) && `the reason that cites ${fileOf(Segment, s.id)} does not say in the segment's own words how ${s.name} buy`;
    }),
    ...partnerChannels(f).map((c) => channelUnsaid(d, c)),
  ]);
};
/** The question, once it was opened. */
export const programQuestionOf = (f: Facts): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === PROGRAM);
