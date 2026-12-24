---
name: check-design
description: Run Daedalus's design checks on a draft, wherever the file sits, and fix what they find before anyone sees it. Use before showing Torian any design, spec, view, page or redesign, before opening a design pull request, and before saying a design is ready, done or complete.
---

# Check a design

A design is code that runs (EE-542), so this skill runs it. Daedalus's checks read only `docs/master/`, so a draft kept anywhere else used to pass unread. This skill runs the same rules on the draft itself.

Extends pstack's `principle-prove-it-works`.

## 1. Run it

From a checkout of `MGNMTY/Naive`:

```
node packages/daedalus/src/checks/check-draft.ts <file> --as <view>
```

- `--as` names the view the draft lands in: its id, its folder of `docs/master/`, or `daedalus/<folder>`. A new view takes the folder name it will have. Without it, links are not checked.
- Add `--page` when the draft is one page beside a view's README. A whole view owes thirteen sections, and a page owes a gap table.
- `ERR_MODULE_NOT_FOUND` means the checkout has no packages yet: run `npm install` at its root, about 25 seconds.

- It then runs every test and model that an answered gap table row links, and says how many rows are proven. A failing or missing one is a finding. A row that links neither is printed as `unproven`, and one that links only a model as `model only`: once the code exists, that row needs a test too.
- Models need Java 21 and take seconds each. A model that cannot run stops the command with exit code 2, and never counts as holding.

## 2. Fix every finding

Fix the draft and run it again until it reports 0 findings. Do not explain a finding away. If a rule is wrong for this design, say so to Torian in the same message that shows the design.

For each `unproven` row, write the scenario or the model that shows the answer, and link it. Only a reason that cannot be run (purpose, law, or what we chose not to do) may stay in words, with the name of the person who decided it. Never link a test that does not show what the row says.

A section that does not apply says so with its reason. A heading with filler under it passes the command and is worse than a missing one.

## 3. Answer what the command cannot

It finds missing text and claims that fail when run. It cannot tell whether a test shows what its row says, or what nobody asked. Read the draft and answer these yourself:

1. For each of the eight aspects (structure, behavior, function, effects, derivation, authority, observation, purpose): does the text answer it for the system itself, and for what the system lets its parts express?
   Then ask each aspect the question of its good (EE-541), and name every one the design cannot answer yes to:
   - structure: Is each real thing here once, linked to what it truly depends on?
   - behavior: Does it change only in ways that make sense, and is honest work never blocked?
   - function: Does it turn its inputs into the result it promises, and leave other parts' work alone?
   - effects: Does what was decided happen, once, and do we know whether it did?
   - derivation: Does every conclusion follow from the facts, and change when they do?
   - authority: Is each decision made by the person it belongs to, and is nobody asked about trivia?
   - observation: Can we see what happened and why, without noise or prying?
   - purpose: Does it serve an end a person chose, weighed against their other ends?
2. Does each lifecycle or loop have a statechart, a model that was run, and one run walked from start to end, with the model's bug path as the failure case?
3. Does each of the twelve gap table rows have a real answer, or an open row that names what is missing?
4. Is every claim that something exists, or is missing, backed by the code or the design you opened, not by a count or a list?

## 4. Report it

Show the command's first line as printed, then its `proofs` line and every unproven row, then each gap that question 1 to 4 left, in the message itself. Never write "complete" because the command reports 0 findings: write "no section is missing", and name what is still open.
