// Who approved a page of marketing content, written by the door. The page's lifecycle is its kind's
// (../engine/kinds/marketing-content.ts); this says only whose name and which time the saved page carries. Pure.

type Page = Readonly<Record<string, unknown>>;

/** A page as it is saved, or why it is not. */
export type Signed = { readonly page: Page } | { readonly refused: string };

/** The fields of a page beside its approval, in one order. */
const wordsOf = (page: Page): string => {
  const { publish: _publish, approved_by: _by, approved_at: _at, ...rest } = page;
  return JSON.stringify(Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1)));
};

/**
 * The approval a write carries, which the door writes and nobody types for another person. A person's `publish: true`
 * takes that person's id and the time. An agent names nobody: its `publish: true` asks for an approval, and so do its
 * new words over approved ones, or a person's yes to them would take the page off the site. Pure.
 */
export function sign(before: Page | null, after: Page, by: { readonly kind: "agent" | "person"; readonly id: string | null; readonly now: string }): Signed {
  const { approved_by: named, approved_at: _at, ...page } = after;
  const standing = before?.["publish"] === true ? before : null, reworded = standing !== null && wordsOf(standing) !== wordsOf(page);
  if (by.kind === "agent") return { page: reworded ? { ...page, publish: true } : page };
  if (after["publish"] !== true) return { page };
  if (by.id === null) return named === undefined ? { refused: "a page is published by a person, so say who approves these words" } : { page: after };
  // The page as it stands carries the last approver's name, and a person who edits it sends that name back.
  if (named !== undefined && named !== by.id && named !== standing?.["approved_by"]) return { refused: `${by.id} cannot approve these words as ${String(named)}: a person approves in their own name` };
  return { page: standing !== null && !reworded ? standing : { ...page, approved_by: by.id, approved_at: by.now } };
}
