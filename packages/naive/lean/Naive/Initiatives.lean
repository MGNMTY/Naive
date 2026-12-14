/-
  Initiatives (the APQC fold, sections 2.3 and 6.4; EE-300). An initiative is proposed, active, suspended, done or
  dropped, and it owns its phase node `phase/<initiative>`, which is the phase kind's table keyed per initiative.

  The initiative is a node kind of the venture graph, so its machine is the one machine every kind runs
  (`Naive/Graph/Machine.lean`) and its table is generated from the TypeScript kind
  (`packages/naive/src/engine/kinds/initiative.ts`) into `Naive/Generated/GraphTables.lean`, with every case of its
  `step` into `Naive/Generated/GraphCases.lean`. This file holds no machine of its own: it keeps the initiative's
  rules about suspension as decided facts of the table and corollaries of the generic theorems.

  Proved here: only a person leaves suspended for active (`only_person_resumes`), and an agent or a system that tries
  is never moved (`agent_never_resumes`); only the clock suspends, and only through the `noticed` guard
  (`only_clock_suspends`); and done and dropped are absorbing (`done_and_dropped_absorbing`).

  Not proved here: that `noticed` reads the timeline. The Lean model reads a guard by name, so what the guard reads is
  the TypeScript kind's, and `initiative-test.ts` runs the TLC model's bug path (SuspensionFlag.cfg) against it.

  Core Lean only, no Mathlib, and no `Concept` definition.
-/

import Naive.Generated.GraphTables

namespace Initiatives

open Graph

/-- [D] The initiative kind's table, as `describe` in machine.ts gives it. -/
abbrev initiative : Table := Graph.Generated.initiative

/--
  [S] Only a person resumes: every row from suspended to active is on an event the table says only a person fires.
  False if opening the app, a payment arriving or an agent could bring a suspended initiative back.
-/
theorem only_person_resumes :
    initiative.moves.all (fun r =>
      r.src != "suspended" || r.to != some "active" ||
        initiative.events.any (fun e => e.kind == r.event && e.fire == Authority.person)) := by decide

/-- [S] So an agent or a system never resumes a suspended initiative: the door refuses it, and it stays suspended. -/
theorem agent_never_resumes (a : Act) (g : String → Bool) (hq : a.principal ≠ Principal.person) :
    (step initiative "suspended" "resume" a g).verdict ≠ .moved :=
  only_person initiative "suspended" "resume" a g
    { kind := "resume", cls := .act, fire := .person, agent := .refuse, overridable := false }
    (by decide) rfl hq

/--
  [S] Only the clock suspends, and only through `noticed`: every row into suspended is on a clock timer and names the
  guard. False if a write, an act or a suspension with no notice after the last activity could suspend it.
-/
theorem only_clock_suspends :
    initiative.moves.all (fun r =>
      r.to != some "suspended" ||
        (r.guards.contains "noticed" &&
          initiative.events.any (fun e => e.kind == r.event && e.cls == EventClass.timer && e.fire == Authority.system "clock"))) := by
  decide

/-- [S] Done and dropped are absorbing: no row of the table comes from either. -/
theorem done_and_dropped_absorbing : initiative.moves.all (fun r => r.src != "done" && r.src != "dropped") := by decide

end Initiatives
