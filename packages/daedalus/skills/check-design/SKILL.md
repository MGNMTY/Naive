---
name: check-design
description: Run Daedalus's design checks on a draft, wherever the file sits, and fix what they find before anyone sees it. Use before showing Torian any design, spec, view, page or redesign, before opening a design pull request, and before saying a design is ready, done or complete.
---

# Check a design

Daedalus says what a finished design must contain. Its checks read only `docs/master/`, so a draft kept anywhere else used to pass unread. This skill runs the same rules on the draft itself. A draft is a design, so it also links the running code it describes.

Extends pstack's `principle-prove-it-works`.

## 1. Run it

From a checkout of `MGNMTY/Naive`:

```
node packages/daedalus/src/checks/check-draft.ts <file> --as <view>
```

- `--as` names the view the draft lands in: its id, its folder of `docs/master/`, or `daedalus/<folder>`. A new view takes the folder name it will have. Without it, links are not checked.
- Add `--page` when the draft is one page beside a view's README. A whole view owes thirteen sections, and a page owes a gap table.
- `running code` findings mean the design started from a page: it links no `*.design.ts` module, or that module's groundwork is missing. Go back to [the way in](../daedalus/SKILL.md). Adding a link does not fix it. A file that main already holds, word for word, is excused, and the output says so.
- `ERR_MODULE_NOT_FOUND` means the checkout has no packages yet: run `npm install` at its root, about 25 seconds.

A design in code, a module named `*.design.ts`, has a check of its own:

```
node packages/daedalus/src/checks/check-design-grid.ts <file>
```

It asks five questions (does it work, each error, the edges, two at once, dies halfway) in each aspect of each layer and connection the design touches, and names every one left blank. It can't see a layer the design forgot to name, so walk the real thing from the person's first act to the last row and compare.

It also finds a test that a file makes through a helper imported by name from another file. It does not follow a default import or `import * as`, so such a test reads as missing.

It prints first what is not proven for real. Never report a run against a stand-in as proof of the real service: say what is missing, and ask the person named for it in the same message.

## 2. Fix every finding

Fix the draft and run it again until it reports 0 findings. Do not explain a finding away. If a rule is wrong for this design, say so to Torian in the same message that shows the design.

A section that does not apply says so with its reason. A heading with filler under it passes the command and is worse than a missing one.

## 3. Answer what the command cannot

It finds missing text, never a wrong answer. Read the draft and answer these yourself:

1. Does the design answer each of the eight aspect questions below, for the system itself and for what the system lets its parts express? First ask whether the answer is there, then whether it is good. Then run its test. The command names each test the design does not have yet.
2. Does each lifecycle or loop have a statechart, a model that was run, and one run walked from start to end, with the model's bug path as the failure case?
3. Does each of the twelve gap table rows have a real answer, or an open row that names what is missing?
4. Is every claim that something exists, or is missing, backed by the code or the design you opened, not by a count or a list?

### The eight aspects, in the order a design runs

1. **Purpose.** What is this for the sake of? The end is the measure of the means.
   Test: Take the goal away. If nothing in the design changes, it fails.
2. **Function.** What can others count on it for, and what does it need to do that? Nothing can give what it doesn't have.
   Test: Take away one thing it needs. It must refuse to run and name what's missing.
3. **Authority.** Who may see this, who may decide it, and who gave them that right? A right comes only from someone who had it, and whoever uses it answers for it.
   Test: Trace each decision back to the person who gave the right. A broken chain fails.
4. **Behavior.** From here, what can happen next, and what can't? Every change has a cause, and where a thing is now limits what comes next.
   Test: Try every event in every state. One with no answer, or a state it can never leave by accident, fails.
5. **Structure.** What is it, and what makes it the same thing tomorrow? A thing is one thing, with one identity.
   Test: Change everything about it that can change. If you can't tell it's the same thing, it fails.
6. **Derivation.** What follows from what we know, and what would change it? A conclusion stands only as long as what it rests on.
   Test: Delete everything worked out and rebuild it. Any difference fails.
7. **Effects.** What do we do or ask outside our own records, and how will we know it happened? We can act on the outside, but only the outside can tell us what happened.
   Test: Kill it halfway. It must finish the work once and know that it did.
8. **Observation.** What happened, who says so, and how would we find out if they were wrong? A record proves something was said, not that it's true.
   Test: Feed it a false record. If nothing could ever catch it, it fails.

## 4. Report it

Show the command's first line as printed, then each gap that question 1 to 4 left, in the message itself. Never write "complete" because the command reports 0 findings: write "no section is missing", and name what is still open.
