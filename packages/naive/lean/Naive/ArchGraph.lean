/-
  The architecture graph's derived kinds (EE-354, C2.8 section 10.1, D14): the Lean mirror of the four pure rules in
  `packages/daedalus/src/kinds.ts`. Each definition here is the TypeScript function of the same name, branch for
  branch.

  * `moduleState` is `moduleState`, and `State` of `docs/master/daedalus/models/arch-graph/ArchGraph.tla`.
  * `viewState`, `checkState` and `standardState` are the TypeScript rules of the same names.

  Proved: the placement check fails exactly on an orphan or a misplaced module (`truthful`, the model's `Truthful`
  for every input, not only the 54 states TLC reached); a module no view declares is never placed (`undeclared_fails`
  unless it has no folder at all); a declared module away from its zone always fails (`away_fails`); and a failing
  last run makes a check failing whatever else holds (`fail_wins`). Core Lean, no `Concept` definition, so it needs
  no admitted term of its own.
-/
namespace ArchGraph

inductive ModuleState | absent | declared | scaffolded | built | misplaced | orphan
  deriving DecidableEq, Repr

/-- What a module's state is derived from: a live view declares it, its folders, and its code. -/
structure ModuleFacts where
  declared : Bool
  here : Bool
  away : Bool
  code : Bool
  deriving DecidableEq, Repr

def moduleState (f : ModuleFacts) : ModuleState :=
  if !f.declared then (if f.here || f.away then .orphan else .absent)
  else if f.away then .misplaced
  else if !f.here then .declared
  else if f.code then .built else .scaffolded

/-- What the placement check sees, as `CheckFails` of the model with the tree walked. -/
def checkFails (f : ModuleFacts) : Bool :=
  (!f.declared && (f.here || f.away)) || (f.declared && f.away)

def failing (s : ModuleState) : Bool :=
  s == .orphan || s == .misplaced

/-- The placement check fails exactly on an orphan or a misplaced module, for every input. -/
theorem truthful (f : ModuleFacts) : checkFails f = failing (moduleState f) := by
  cases f with
  | mk d h a c => cases d <;> cases h <;> cases a <;> cases c <;> rfl

/-- A module no live view declares, with a folder, is an orphan. -/
theorem undeclared_fails (f : ModuleFacts) (hd : f.declared = false) (hf : (f.here || f.away) = true) :
    moduleState f = .orphan := by
  simp [moduleState, hd, hf]

/-- A declared module with a folder outside its zone's folder is misplaced. -/
theorem away_fails (f : ModuleFacts) (hd : f.declared = true) (ha : f.away = true) :
    moduleState f = .misplaced := by
  simp [moduleState, hd, ha]

inductive Implemented | no | partly | yes
  deriving DecidableEq, Repr

inductive ViewState | undesigned | designed | verified | built | done
  deriving DecidableEq, Repr

def viewState (onMain verified : Bool) (implemented : Implemented) (openNotBuilt : Nat) : ViewState :=
  if !onMain then .undesigned
  else if !verified then .designed
  else if implemented != .yes then .verified
  else if openNotBuilt > 0 then .built else .done

inductive LastRun | pass | fail | never
  deriving DecidableEq, Repr

inductive CheckState | written | registered | required | failing
  deriving DecidableEq, Repr

def checkState (registered required : Bool) (lastRun : LastRun) : CheckState :=
  if lastRun == .fail then .failing
  else if required then .required
  else if registered then .registered else .written

/-- A failing last run makes a check failing, whatever else holds. -/
theorem fail_wins (registered required : Bool) : checkState registered required .fail = .failing := by
  simp [checkState]

inductive StandardState | recorded | checked | unchecked
  deriving DecidableEq, Repr

def standardState (adopted : Bool) (checked : Option String) : StandardState :=
  if !adopted then .recorded
  else match checked with
    | none => .unchecked
    | some _ => .checked

end ArchGraph
