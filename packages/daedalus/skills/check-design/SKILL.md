---
name: check-design
description: Run Daedalus's design checks on a draft, wherever the file sits, and fix what they find before anyone sees it. Use before showing Torian any design, spec, view, page or redesign, before opening a design pull request, and before saying a design is ready, done or complete.
---

# Check a design

Daedalus says what a finished design must contain. Its checks read only `docs/master/`, so a draft kept anywhere else used to pass unread. This skill runs the same rules on the draft itself.

Extends pstack's `principle-prove-it-works`.

## 1. Run it

From a checkout of `MGNMTY/Naive`:

```
node packages/daedalus/src/checks/check-draft.ts <file> --as <view>
```

- `--as` names the view the draft lands in: its id, its folder of `docs/master/`, or `daedalus/<folder>`. A new view takes the folder name it will have. Without it, links are not checked.
- Add `--page` when the draft is one page beside a view's README. A whole view owes thirteen sections, and a page owes a gap table.
- `ERR_MODULE_NOT_FOUND` means the checkout has no packages yet: run `npm install` at its root, about 25 seconds.

A design in code, a module named `*.design.ts`, has a check of its own:

```
node packages/daedalus/src/checks/check-design-grid.ts <file>
```

It asks five questions (does it work, each error, the edges, two at once, dies halfway) in each aspect of each layer and connection the design touches, and names every one left blank. It can't see a layer the design forgot to name, so walk the real thing from the person's first act to the last row and compare.

It prints first what is not proven for real. Never report a run against a stand-in as proof of the real service: say what is missing, and ask the person named for it in the same message.

## 2. Fix every finding

Fix the draft and run it again until it reports 0 findings. Do not explain a finding away. If a rule is wrong for this design, say so to Torian in the same message that shows the design.

A section that does not apply says so with its reason. A heading with filler under it passes the command and is worse than a missing one.

## 3. Answer what the command cannot

It finds missing text, never a wrong answer. Read the draft and answer these yourself:

1. For each of the eight aspects (structure, behavior, function, effects, derivation, authority, observation, purpose): does the text answer it for the system itself, and for what the system lets its parts express?
2. Does each lifecycle or loop have a statechart, a model that was run, and one run walked from start to end, with the model's bug path as the failure case?
3. Does each of the twelve gap table rows have a real answer, or an open row that names what is missing?
4. Is every claim that something exists, or is missing, backed by the code or the design you opened, not by a count or a list?

## 4. Report it

Show the command's first line as printed, then each gap that question 1 to 4 left, in the message itself. Never write "complete" because the command reports 0 findings: write "no section is missing", and name what is still open.
