<!-- Copied 2026-12-19 from Torian's account skill "gap-hunt" so builders outside Claude can read it. The account skill is the source until EE-413 work instructions move here for good. On 2026-12-19 this copy added the concept families step (step 7) and the Concept families output table, at Torian's request. -->


# Gap hunt

A repeatable pass that turns up what a design has not modeled yet. It never builds anything: every finding is architected, deleted or deferred, and a person decides.

If pstack's attack-the-premise skill is available, run it first on the same target and feed its findings into step 3.

## Inputs

- The target: a design note, requirements file, spec, plan or doc section.
- The venture's goals, ICP records and phase, when the target belongs to a venture.
- The industry canvas, if one exists (see step 6).

## Steps

1. **Name the target and its claim.** One sentence: what the target says will be true when it is done.

2. **Six questions at two scales.** For the thing the target describes, answer who, what, how, when, where and why, once as it stands and once for each record or decision it produces (provenance). Mark each answer modeled, partly modeled or missing. The least-modeled question is the first gap.

3. **Attack every premise.** For each requirement or assumption:
   - Who asked for it, by name? A requirement with no named owner is suspect.
   - What evidence supports it? Cite the record, interview or source. None means it is a hypothesis, labeled as such.
   - Would the design still hold if it were false?

4. **Rigid or not.** For each noun, ask whether the thing can stop being it and remain the same thing. Yes means a phase or role (anti-rigid); no means identity or a function (rigid). A noun filed on the wrong side is a gap.

5. **Trace to need.** Every requirement must trace to a goal, an ICP need or an exit criterion. Untraced requirements are deleted or flagged; untraced effort is overbuilding.

6. **Industry check.** Treat the whole industry as one venture. For each capability in the target, ask whether it already exists anywhere in the industry. If it exists, it is parity; if not, it is a candidate for differentiation. Only differentiators justify new engineering beyond parity.

7. **Concept families.** Ask which established concept families govern the problem space the target sits in: disciplines, standards, or formal bodies of knowledge (for example state machines for lifecycles, access control models for authority, or queuing theory for load).
   - For each concept family, name the family and its canonical standard or literature.
   - Mark whether the target models it, reinvents part of it ad hoc under a local name, or misses it entirely.
   - Note both what the family adds and what tradeoffs or failure modes it warns about, so the team does not blindly adopt heavyweight machinery when a narrow slice fits.
   - How a family is best built, and whether our code keeps to it, is the work of [concept-family](./concept-family.md) (EE-517), and a design is not agreed without it.
   - Every concept family that is missing or reinvented ad hoc goes into the Gaps table as a finding.

8. **Twelve fixed lifecycle questions (HAZOP guide words).** For every node kind and every view the target touches, answer each of these, and never add or drop one per target:
   1. The definition changes while an instance is live (OTHER THAN)
   2. Something it read changes (AFTER)
   3. What starts it, and can it start itself (MORE / REVERSE)
   4. An input is missing (NO / LESS)
   5. A person or outside party answers late or never (LATE / NO)
   6. The same event arrives twice (AS WELL AS)
   7. An answer is wrong, and how that is caught (OTHER THAN)
   8. What bounds its cost and time (MORE)
   9. What leaves the box and cannot be undone (REVERSE)
   10. Two of it run at once on the same thing (AS WELL AS)
   11. It is ended, cancelled or retired part way (PART OF)
   12. Who may act on it, and who decides (OTHER THAN)
   Each row is answered (link to section or model), not applicable (fixed reason class), or open (owner in the not-built ledger). Rows 1, 2, 3, 5 and 11 are about time and need a statechart model with a bug config each. Write the result as the target's 12-row gap table.

9. **Simplify before adding.** For each gap, try in order: delete the requirement, simplify it, then model it. Only then propose new work (after the five-step order: question, delete, simplify, accelerate, automate).

## Output

First the Concept families table from step 7:

| Concept family | Standard or literature | Status (modeled, ad hoc, missing) | What it adds or warns about |
|---|---|---|---|

Then the Gaps table, most important first:

| Gap | Question it leaves open | Step that found it | Evidence | Proposed action (delete, simplify, model, defer) |

Then the 12-row gap table from step 8. Then one line naming the single gap to close next, and why. Put choices on decision cards; never treat an agent-drafted claim as the owner's.