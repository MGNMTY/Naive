// What 3.5.5.2 opens: one note for each partner there is a piece for that it has not had, and which pieces those may be.
// A piece may go when its licence lets a partner use it and neither its file name nor its source holds a private name.
// What is inside a piece code cannot read, so the person who sends it reads it first. Pure.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import type { Partner } from "../../../../../records/types/partner.record.ts";
import { PublicAssets } from "../../../../../records/types/public-assets.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";
import { exchanges } from "../../an-exchange-a-person-tells.ts";
import { all, type Kept } from "../../../what-a-run-reads.ts";
import { activePartners } from "../active-partners.ts";

type Piece = PublicAssets["assets"][number];
export const sends = exchanges({ prefix: "partner-materials-", told: (n) => !!n.by && !!n.materials?.length });

/** What was bought for our own use, or is kept to its maker, or may not be used to sell, is not a partner's to use. */
const mayUse = (p: Piece): boolean => !["all-rights-reserved", "licensed"].includes(p.license) && !/(^|-)NC(-|$)/.test(p.license);
/** The names that must stay private. One that does not say whether it is private counts as private. */
export const privateNames = (f: Facts): readonly string[] => all(f, PublishTerms).flatMap((t) => t.marks).filter((m) => m.private !== false).map((m) => m.name);
const plain = (text: string): string => ` ${(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ")} `;
const nameIn = (p: Piece, names: readonly string[]): string | undefined => names.find((n) => plain(p.path).includes(plain(n)) || plain(p.source).includes(plain(n)));

const pieces = (f: Facts): readonly Piece[] => all(f, PublicAssets).flatMap((a) => a.assets);
/** The pieces a partner may be sent: none while nobody keeps a list of private names. */
export const allowed = (f: Facts): readonly string[] => {
  const usable = pieces(f).filter(mayUse);
  if (!usable.length || !all(f, PublishTerms).length) return [];
  const names = privateNames(f);
  return usable.filter((p) => nameIn(p, names) === undefined).map((p) => p.path);
};
/** Those of them the partner's company was not sent yet. */
const unsent = (f: Facts, p: Kept<Partner>): readonly string[] => { const had = new Set(all(f, Interaction).filter((n) => n.party === p.party).flatMap((n) => n.materials ?? [])); return allowed(f).filter((x) => !had.has(x)); };

export const toSend = (f: Facts): readonly Brief[] => activePartners(f).filter((p) => unsent(f, p).length && sends.isDue(f, p.id)).map((p) => ({
  about: sends.idOf(f, p.id),
  inputs: { what_the_partnership_is_for: p.purpose },
  fixed: { ...sends.settled(f, p.id), kind: "email", party: p.party },
}));

/** Every partner with a note nobody has finished, or with a piece to have and no note. */
export const notSent = (f: Facts): readonly string[] => activePartners(f).flatMap((p) => { const left = sends.unfinished(f, p.id); return left && (unsent(f, p).length || !sends.isDue(f, p.id)) ? [left] : []; });

/** What the person who sends the pieces reads before they say which went. */
export const choice = (r: Rec, f: Facts): string => {
  const names = privateNames(f);
  return `for ${String(r.value["party"])}: ${String(r.value["about"])}. Pieces that may go: ${allowed(f).join(", ")}. ${names.length ? `Read each one through first for these names, which must stay private: ${names.join(", ")}` : "No name is on the list of names that must stay private"}`;
};
/** Why the pieces a person named cannot have gone, or null. */
export const notAllowed = (r: Rec, f: Facts): string | null => {
  const sent = r.value["materials"], names = privateNames(f), may = new Set(allowed(f));
  if (!all(f, PublishTerms).length) return "nobody keeps the names that must stay private, so no piece may go";
  if (!Array.isArray(sent) || !sent.length) return "it names no piece, and a send with no piece is no send";
  const stray: unknown = sent.find((x) => !may.has(x)), piece = pieces(f).find((p) => p.path === stray);
  if (stray === undefined) return null;
  return !piece ? `${String(stray)} is not in the register of what the business publishes` : !mayUse(piece) ? `the licence of ${piece.path} is ${piece.license}, which does not let a partner use it` : `${piece.path} carries the private name ${nameIn(piece, names)}`;
};
