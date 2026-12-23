---
name: reference-placement
description: "Use whenever a design, answer or doc introduces a standard, paper, method or outside term: put each reference in its proper home and check it is cataloged."
---

# Reference placement

Extends pstack's `principle-encode-lessons-in-structure`.

Every outside reference we rely on has one home: a record in the standards catalog, cited by id from the view that uses it. Prose mentions alone are not a home.

## When
- At the end of any design discussion, draft, decision or answer that named a standard, paper, author, method or outside term.
- Before a docs PR lands.

## Steps
1. **List** every reference introduced: standards (ISO, IEC, IEEE, OMG, W3C, IETF RFC), papers and authors, methods, vendor-neutral terms. Include rejected terms (e.g. "information engineering") as rejected.
2. **Check each against its source**, not a summary: exact title, number, edition, year. Mark anything unverified.
3. **Find its home**: an existing catalog record, or a new one (id, title, edition, publisher, what we use it for, adopted / cited / rejected, license). Never store copyrighted standard text in a public repo: ids, titles, our own definitions and citations only.
4. **Link it**: the view or decision that relies on it cites the record id. One fact is written once, nearest the code or view that makes it true.
5. **Run the check** (the adopted-standards check today; the citations check once built). A reference with no record fails.
6. **Report** the list: reference, home, status, and anything unverified.

## Rules
- Use the established term with its standard meaning before coining one (EE-014).
- Code decides whether a reference is cataloged; a model only drafts the record text.
- Refer to master-design views by proper name with Torian, never codes.
