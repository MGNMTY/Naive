# Master design snapshot, 2026-12-15

This folder saves the master design as it stood on 2026-12-15, before it moves into `docs/master/` as one folder per view.
Start at `INDEX.md`. The 44 views are in `views/`. `MASTER_DESIGN_*` are the old sections, each with a banner naming the view it moved to.
`drafts/` holds work Torian has not verified yet (the Strategy re-derivation). `models/` holds the TLA+ models. TypeScript files end in `.txt` so lint and the type gate skip them. JSON files end in `.txt` too, so the data model check does not read them as records. The Python, TLA+ and Lean files keep their names: they are records of the models and scripts as run, and no build reads them from here.
It is a dated record, not living documentation. Most of what it describes is not built.
