/-
  The `realizes` edge (EE-354, D14): a module realizes the view that declares it. This file is its row of
  `EDGE_RULES` in `packages/naive/src/platform/graph/propagate.ts`, spelled out, and the four facts that row is for.

  Correspondence with the TypeScript:

  * `Stage` is the machine's `Stage`, and `Reading` is what a `Raise` line may read of the dependency besides its
    standing: its stage and its version (`OwnView.version`, null for a node nothing knows).
  * `Edge.pin` is `Edge.pin`, the version of the view the module was built against.
  * `raises` is `alongEdge` run on the `realizes` row: stale at weight note when the view's bytes moved past the
    pin, orphaned at weight impaired when the view is absent or gone.
  * A view deleted from main is not read at all, so the edge's `on` is `unknownNode`: stage absent, no version.
    That is why the row reads absent as well as gone, and `deleted_view_orphaned` is the case it exists for.

  The row reads no standing, so a round of propagation never changes what it raises: it meets the hypotheses of
  `Naive/Graph/Propagate.lean` with nothing to prove. `docs/master/daedalus/models/realizes/Realizes.tla` checks the same
  row over a view's life in TLC: the design holds, a row that reads only gone breaks in one step (goneonly.cfg),
  and an edge that re-pins itself breaks in two (autolink.cfg), which is why the row is declared only.

  Proved: the row raises stale exactly when the view moved past the pin (`stale_iff`), orphaned exactly when the
  view is absent or gone (`orphaned_iff`), orphaned and only orphaned for a deleted view (`deleted_view_orphaned`),
  nothing for a view that is there at its pin (`sound_at_pin`), and so a module it leaves sound realizes a view
  that is there, at the version it was built against (`truthful`).

  Core Lean only, no Mathlib, and no `Concept` definition, so the agreement test asks no admitted term of this file.
-/

namespace Graph.Realizes

/-- [D] The machine's stages. -/
inductive Stage where
  | absent
  | proposed
  | open
  | done
  | gone
  deriving DecidableEq, Repr

/-- [D] What the row may read of the view: its stage and its version, none for a node nothing knows. -/
structure Reading where
  stage : Stage
  version : Option Nat
  deriving DecidableEq, Repr

/-- [D] The edge: the version of the view the module was built against, none for an unpinned edge. -/
structure Edge where
  pin : Option Nat
  deriving DecidableEq, Repr

/-- [D] The two causes the row raises, with their weights. -/
inductive Raised where
  | staleNote
  | orphanedImpaired
  deriving DecidableEq, Repr

/-- [D] The view's bytes are not the ones the edge pinned. A missing pin or version moves past nothing. -/
def movedPastPin (e : Edge) (r : Reading) : Bool :=
  match e.pin, r.version with
  | some p, some v => p != v
  | _, _ => false

/-- [D] The stages that raise orphaned: the view is not there. -/
def orphanStage : Stage → Bool
  | .absent => true
  | .gone => true
  | _ => false

/-- [D] The `realizes` row of `EDGE_RULES`. -/
def raises (e : Edge) (r : Reading) : List Raised :=
  (if movedPastPin e r then [.staleNote] else []) ++ (if orphanStage r.stage then [.orphanedImpaired] else [])

/-- [D] The row raises stale exactly when the view moved past the pin. -/
theorem stale_iff (e : Edge) (r : Reading) : Raised.staleNote ∈ raises e r ↔ movedPastPin e r = true := by
  unfold raises
  cases movedPastPin e r <;> cases orphanStage r.stage <;> simp

/-- [D] The row raises orphaned exactly when the view is absent or gone. -/
theorem orphaned_iff (e : Edge) (r : Reading) :
    Raised.orphanedImpaired ∈ raises e r ↔ (r.stage = .absent ∨ r.stage = .gone) := by
  unfold raises
  cases h : r.stage <;> cases movedPastPin e r <;> simp [orphanStage]

/-- [D] A view deleted from main reads as a node nothing knows, and the module is orphaned and nothing else. -/
theorem deleted_view_orphaned (e : Edge) : raises e ⟨.absent, none⟩ = [.orphanedImpaired] := by
  cases h : e.pin <;> simp [raises, movedPastPin, orphanStage, h]

/-- [D] A view that is there, at the version the module was built against, raises nothing. -/
theorem sound_at_pin (v : Nat) (s : Stage) (hs : orphanStage s = false) :
    raises ⟨some v⟩ ⟨s, some v⟩ = [] := by
  simp [raises, movedPastPin, hs]

/-- [D] A module the row leaves sound realizes a view that is there, and a pinned module the version it pinned. -/
theorem truthful (p v : Nat) (r : Reading) (hv : r.version = some v) (h : raises ⟨some p⟩ r = []) :
    r.stage ≠ .absent ∧ r.stage ≠ .gone ∧ p = v := by
  have hs : Raised.staleNote ∉ raises ⟨some p⟩ r := by simp [h]
  have ho : Raised.orphanedImpaired ∉ raises ⟨some p⟩ r := by simp [h]
  rw [stale_iff] at hs
  rw [orphaned_iff] at ho
  refine ⟨fun e => ho (Or.inl e), fun e => ho (Or.inr e), ?_⟩
  simp [movedPastPin, hv] at hs
  exact hs

end Graph.Realizes
