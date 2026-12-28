# Element and record-type modules: folded out of the view

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#12-gap-table)

- 2026-12-15 gap rules (R6, R7, R8) and local fixes: `importRecord` returns `Versioned<T>` and `store` takes `basedOn`; the input's answers for each state (EE-543) and the typed `trigger` slot; the T1 to T8 check table; request dedupe by record type and owning element; the budget check in the step builders; derived imports in the one cycle check.
- 2026-12-15 review (EE-338): `importRecord` is typed by the declared `inputs`; the declaration is the one owner of what an element reads. `RecordMissing.ready` is removed: it repeated `missing` being empty.
- 2026-12-15 review: part 2 "The element module" (one module per element, `element({... children })`, path `functions/finance/9.2/9.2.1.ts`) replaced by main's element declaration (EE-336, EE-337): data, one file per process, `parent` edges, slots with holes and proposals. The 1.2 `element({...})` sketch with `children`, `owns` and `wiring` was removed for the same reason.
- 2026-12-15 review: part 6 "What this binding changes in the code" (counts measured at c45ceaf) was dropped because a view holds no measurements; its code changes not already here are its not-built line in the record-type modules part. Parts renumbered 1 to 3.
- Added the "Binds" line and the 06:32Z rule (no runtime agent-written modules).
- "owns its folder" and the comment "folder strategy/business-strategy/" replaced by the process group's master record (section 20, [B7](../B7-ownership-and-master-records/README.md)).
- The stakeholder-profile writer in the pilot conflicts with C3's owner (confirmed 04:32Z); confirmed by Torian 04:43Z, settled in the C2.1 re-derivation.
- Section 13's "What changes in the code (for the build plan, not now)" kept as this binding's code changes, marked not built with the measurement commit.
- Added from B4 (confirmed 04:18Z): Effect Schema canonical with JSON Schema generated; the `store`/`compute`/`compile` signatures. Added from B8: `importRecord` and `RecordMissing`.
- Section numbers replaced by view links.
