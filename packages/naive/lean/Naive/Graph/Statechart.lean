/-
  The kernel's statechart machine over configurations (EE-499). This file models SCXML 1.0's
  Appendix D as executable definitions, and proves its properties for every chart, configuration and event.
  `packages/kernel/src/machine/macrostep.ts` runs XState, which follows that algorithm on every chart a kind may have
  (EE-549). `Naive/Generated/StatechartCases.lean` holds its results, and `lake build` checks each one against the
  definitions here.

  Correspondence with the TypeScript:

  * `Chart` is `Chart<S, E>`. `states` is `Object.entries(c.states)` in its order and `trans` is `c.transitions`. A
    configuration's set of active states is a `List Name` in the set's own order, and its history is a list of pairs in
    the map's own order.
  * `ancestors`, `children` and `isDone` carry the names they have there. `documentOrder`, `lcca`, `entrySet` and
    `effectiveTargets` are XState's work there. A definition that recurses on the tree takes the number of states as
    fuel; a well-formed chart is never deeper than that (`depth_le`, `mem_documentOrder`, `entrySet_fills`).
  * `chosen` settles the picks that conflict: each pick in document order, against the ones chosen before it.
  * `take` leaves and enters, `micro` is one whole microstep with its trace, and `microstep` is its configuration.
  * `runToEnd` is the TypeScript `macrostep` with its three answers, and `settle` is its queue of done events with the
    same bound. `macrostep` is the configuration a node is left in: a refused event leaves it as it was.
  * A `when` guard, a `holds` reading and the kind's data are not in the model, which covers control only. A reading of
    the guards takes transitions away, so `micro_legal_guarded` carries legality to every reading.
  * The done events of one microstep are in the TypeScript's order. When two regions of a parallel finish in one
    microstep it raises the parallel's done event before the second region's, where Appendix D raises it after both.
    The theorems here hold either way.

  Proved: a node starts in a legal configuration (`init_legal`); a microstep keeps a configuration legal and its
  history one a legal configuration left (`micro_legal`), and so does a whole macrostep (`macrostep_legal`), so every
  configuration a node can reach is legal (`replay_legal`); replay is a left fold, so a checkpoint after any prefix is
  sound (`replay_prefix`); and a done event is raised for a state only when each of its regions is final
  (`done_when_final`). Two examples say why the statements read as they do: legality of the active states alone is not
  kept when the history is made up (`micro_legal_needs_history`), and the done events of a microstep are not a function
  of the configurations before and after it (`done_needs_event`).

  Core Lean only, no Mathlib, and no `Concept` definition, so the agreement test asks no admitted term of this file.
-/

namespace Graph.Statechart

/-- [D] A state's id, or an event's. A done event of `s` is the name `done.s`. -/
abbrev Name := String

/-- [D] What a compound state remembers when it is left: its active child, or its active leaves at any depth. -/
inductive Memory where
  | shallow
  | deep
  deriving DecidableEq, Repr

/-- [D] The four types of state. A compound names the child it starts in and what it remembers. -/
inductive Kind where
  | atomic
  | final
  | compound (initial : Name) (history : Option Memory)
  | parallel
  deriving DecidableEq, Repr

/-- [D] One state of the chart. The root is the one with no parent. -/
structure Node where
  name : Name
  parent : Option Name
  kind : Kind
  deriving DecidableEq, Repr

/-- [D] One transition. `history` goes to what the target remembers, `internal` keeps a compound source active when
    the target is inside it, and `stay` is taken with no state left or entered. -/
structure Trans where
  src : Name
  on : Name
  to : Name
  history : Bool := false
  internal : Bool := false
  stay : Bool := false
  deriving DecidableEq, Repr

/-- [D] A chart. States and transitions are in the order the chart lists them, which is the document order. -/
structure Chart where
  states : List Node
  trans : List Trans
  root : Name
  deriving DecidableEq, Repr

/-- [D] The active states, and what each compound that was left remembers. -/
structure Config where
  active : List Name
  history : List (Name × List Name)
  deriving DecidableEq, Repr

/-- [D] What one microstep left, entered and finished, each in order. -/
structure Trace where
  exited : List Name
  entered : List Name
  done : List Name
  deriving DecidableEq, Repr

/-- [D] One microstep: the configuration after it, its trace and the transitions it took. -/
structure Micro where
  cfg : Config
  trace : Trace
  taken : List Trans
  deriving DecidableEq, Repr

/-! ## The tree -/

/-- [D] The state of this name, or none. -/
def node? (c : Chart) (s : Name) : Option Node := c.states.find? (fun n => n.name == s)

/-- [D] The state one sits in. -/
def parentOf (c : Chart) (s : Name) : Option Name := (node? c s).bind (·.parent)

/-- [D] The type of a state, or none for a name the chart lacks. -/
def kindOf (c : Chart) (s : Name) : Option Kind := (node? c s).map (·.kind)

/-- [D] Whether a state is compound. -/
def isCompound (c : Chart) (s : Name) : Bool :=
  match kindOf c s with
  | some (.compound _ _) => true
  | _ => false

/-- [D] Whether a state holds no states by its type. -/
def isLeaf (c : Chart) (s : Name) : Bool :=
  match kindOf c s with
  | some .atomic => true
  | some .final => true
  | _ => false

/-- [D] The states whose parent is `s`, in the order the chart lists them. -/
def children (c : Chart) (s : Name) : List Name := (c.states.filter (fun n => n.parent == some s)).map (·.name)

/-- [D] The first `n` states above `s`, nearest first. -/
def above (c : Chart) : Nat → Name → List Name
  | 0, _ => []
  | n + 1, s =>
    match parentOf c s with
    | none => []
    | some p => p :: above c n p

/-- [D] Every state above `s`, nearest first. A chain of parents is never longer than the chart. -/
def ancestors (c : Chart) (s : Name) : List Name := above c c.states.length s

/-- [D] Whether `s` is a proper descendant of `d`. -/
def isDescendant (c : Chart) (s d : Name) : Bool := (ancestors c s).contains d

/-- [D] The tree under `s` to a depth of `n`: a state before its children, siblings as listed. -/
def walk (c : Chart) : Nat → Name → List Name
  | 0, _ => []
  | n + 1, s => s :: (children c s).flatMap (walk c n)

/-- [D] Every state in document order. -/
def documentOrder (c : Chart) : List Name := walk c (c.states.length + 1) c.root

/-- [D] The least common compound ancestor of `s` and `others` (SCXML findLCCA), the root when there is none. -/
def lcca (c : Chart) (s : Name) (others : List Name) : Name :=
  ((ancestors c s).find? (fun a => (isCompound c a || a == c.root) && others.all (fun x => isDescendant c x a))).getD c.root

/-! ## What a transition enters -/

/-- [D] What `s` remembers. Nothing and an empty memory read the same, as they do in the TypeScript. -/
def recalled (h : List (Name × List Name)) (s : Name) : List Name := (h.lookup s).getD []

/-- [D] The states to enter for `t`, completed downward by initial states, history and every region of a parallel. -/
def entrySet (c : Chart) (h : List (Name × List Name)) : Nat → Bool → Name → List Name
  | 0, _, _ => []
  | n + 1, useHistory, t =>
    match kindOf c t with
    | none => []
    | some (.compound initial memory) =>
      t :: (match if useHistory then recalled h t else [] with
        | [] => entrySet c h n false initial
        | r :: rs =>
          if memory = some .deep then (r :: rs).flatMap (fun x => (x :: ancestors c x).takeWhile (fun a => a != t))
          else ((r :: rs).filter (fun x => parentOf c x == some t)).flatMap (entrySet c h n false))
    | some .parallel => t :: (children c t).flatMap (entrySet c h n useHistory)
    | some _ => [t]

/-- [D] `entrySet` with fuel for the whole depth of the chart. -/
def entering (c : Chart) (h : List (Name × List Name)) (useHistory : Bool) (t : Name) : List Name :=
  entrySet c h (c.states.length + 1) useHistory t

/-- [D] Where a transition goes: its target, or for a history target what the history holds, else the initial child
    (SCXML getEffectiveTargetStates). -/
def effectiveTargets (c : Chart) (h : List (Name × List Name)) (t : Trans) : List Name :=
  if t.history then
    match kindOf c t.to with
    | some (.compound initial _) =>
      match recalled h t.to with
      | [] => [initial]
      | r :: rs => r :: rs
    | _ => [t.to]
  else [t.to]

/-- [D] The transition's domain (SCXML getTransitionDomain): the state it stays inside. -/
def domain (c : Chart) (h : List (Name × List Name)) (t : Trans) : Name :=
  let targets := effectiveTargets c h t
  if t.internal && isCompound c t.src && targets.all (fun s => isDescendant c s t.src) then t.src
  else lcca c t.src targets

/-! ## Which transitions are taken -/

/-- [D] The first transition the leaf or its nearest ancestor has on this event. -/
def pick (c : Chart) (e leaf : Name) : Option Trans :=
  (leaf :: ancestors c leaf).findSome? (fun s => c.trans.find? (fun t => t.src == s && t.on == e))

/-- [D] What each active leaf picks, in document order, each transition once. -/
def picks (c : Chart) (k : Config) (e : Name) : List Trans :=
  (((documentOrder c).filter (fun s => k.active.contains s && (children c s).isEmpty)).filterMap (pick c e)).eraseDups

/-- [D] The states a transition leaves: every active state below its domain, and none when it stays. -/
def exitSet (c : Chart) (k : Config) (t : Trans) : List Name :=
  if t.stay then [] else
    let d := domain c k.history t
    k.active.filter (fun s => isDescendant c s d)

/-- [D] Whether two transitions would leave the same state. -/
def conflicts (c : Chart) (k : Config) (t u : Trans) : Bool :=
  let leaves := exitSet c k t
  (exitSet c k u).any (fun s => leaves.contains s)

/-- [D] One pick against the ones chosen before it (SCXML removeConflictingTransitions): it replaces its rivals when
    its source is inside each of theirs, and otherwise the picks made first stand. -/
def choose (c : Chart) (k : Config) (chosen : List Trans) (t : Trans) : List Trans :=
  if (chosen.filter (conflicts c k t)).all (fun x => isDescendant c t.src x.src)
  then chosen.filter (fun x => !conflicts c k t x) ++ [t]
  else chosen

/-- [D] The transitions one event takes. -/
def chosen (c : Chart) (k : Config) (e : Name) : List Trans := (picks c k e).foldl (choose c k) []

/-! ## One microstep -/

/-- [D] What `s` remembers when it is left from `active`. A state that keeps no history remembers nothing. -/
def remember (c : Chart) (active : List Name) (s : Name) : List Name :=
  match kindOf c s with
  | some (.compound _ (some .deep)) => active.filter (fun x => isDescendant c x s && isLeaf c x)
  | some (.compound _ (some .shallow)) => active.filter (fun x => parentOf c x == some s)
  | _ => []

/-- [D] Whether a state keeps a history. -/
def keepsHistory (c : Chart) (s : Name) : Bool :=
  match kindOf c s with
  | some (.compound _ (some _)) => true
  | _ => false

/-- [D] The history with one state's memory replaced in its place, or added last. -/
def setMemory : List (Name × List Name) → Name → List Name → List (Name × List Name)
  | [], s, m => [(s, m)]
  | (a, b) :: h, s, m => if a == s then (s, m) :: h else (a, b) :: setMemory h s m

/-- [D] The states a microstep leaves, children before their parents. -/
def exitedBy (c : Chart) (k : Config) (ts : List Trans) : List Name :=
  let leaving := ts.flatMap (exitSet c k)
  ((documentOrder c).filter (fun s => leaving.contains s)).reverse

/-- [D] The history after the states left have each written what they remember. -/
def historyAfter (c : Chart) (k : Config) (exited : List Name) : List (Name × List Name) :=
  exited.foldl (fun h s => if keepsHistory c s then setMemory h s (remember c k.active s) else h) k.history

/-- [D] What one transition adds to the states to enter: its target completed downward, the states between its domain
    and its target, and the other regions of every parallel entered on the way down. -/
def enterFor (c : Chart) (h : List (Name × List Name)) (still : List Name) (d : Name) (enter : List Name) (t : Trans) : List Name :=
  let up := ancestors c t.to
  let enter := enter ++ entering c h t.history t.to ++ up.filter (fun a => isDescendant c a d)
  ((up.filter (fun a => kindOf c a == some .parallel && !still.contains a)).flatMap (children c)).foldl
    (fun enter r => if enter.contains r || isDescendant c t.to r then enter else enter ++ entering c h false r) enter

/-- [D] Every state to enter. -/
def enterAll (c : Chart) (k : Config) (h : List (Name × List Name)) (still : List Name) (ts : List Trans) : List Name :=
  ts.foldl (fun enter t => if t.stay then enter else enterFor c h still (domain c k.history t) enter t) []

/-- [D] Whether a state is done: a compound when its active child is final, a parallel when every region is. -/
def isDone (c : Chart) (active : List Name) : Nat → Name → Bool
  | 0, _ => false
  | n + 1, s =>
    match kindOf c s with
    | some (.compound _ _) => (children c s).any (fun r => active.contains r && kindOf c r == some .final)
    | some .parallel => (children c s).all (isDone c active n)
    | _ => false

/-- [D] The parallels above that are done, up to the first state that is not one. -/
def doneAbove (c : Chart) (active : List Name) : Nat → Option Name → List Name
  | 0, _ => []
  | _, none => []
  | n + 1, some p =>
    if kindOf c p == some .parallel && isDone c active (c.states.length + 1) p then p :: doneAbove c active n (parentOf c p) else []

/-- [D] The done events one entered state raises: its compound parent's when it is final, then each parallel above
    whose regions are all done, each once. -/
def raise (c : Chart) (active done : List Name) (s : Name) : List Name :=
  match kindOf c s, parentOf c s with
  | some .final, some p =>
    if isCompound c p then
      (doneAbove c active c.states.length (parentOf c p)).foldl (fun done q => if done.contains q then done else done ++ [q]) (done ++ [p])
    else done
  | _, _ => done

/-- [D] The done events of the states entered, asked as each is entered: a parallel finishes with its last region. -/
def raiseAll (c : Chart) : List Name → List Name → List Name → List Name
  | _, [], done => done
  | active, s :: l, done => raiseAll c (active ++ [s]) l (raise c (active ++ [s]) done s)

/-- [D] The microstep that takes these transitions. -/
def take (c : Chart) (k : Config) (ts : List Trans) : Micro :=
  let exited := exitedBy c k ts
  let history := historyAfter c k exited
  let still := k.active.filter (fun s => !exited.contains s)
  let enter := enterAll c k history still ts
  let entered := (documentOrder c).filter (fun s => enter.contains s && !still.contains s)
  let active := still ++ entered
  { cfg := { active, history }, trace := { exited, entered, done := raiseAll c still entered [] }, taken := ts }

/-- [D] One microstep with its trace. None when no transition is enabled. -/
def micro (c : Chart) (k : Config) (e : Name) : Option Micro :=
  match chosen c k e with
  | [] => none
  | t :: ts => some (take c k (t :: ts))

/-- [D] One microstep's configuration. -/
def microstep (c : Chart) (k : Config) (e : Name) : Option Config := (micro c k e).map (·.cfg)

/-- [D] The done events one microstep raises, in order. -/
def doneRaised (c : Chart) (k : Config) (e : Name) : List Name :=
  match micro c k e with
  | none => []
  | some m => m.trace.done

/-! ## One macrostep, and replay -/

/-- [D] What one admitted event did. `noEnd` counts the done events run before the machine gave up. -/
inductive Macro where
  | moved (cfg : Config) (trace : List Trace)
  | noTransition
  | noEnd (after : Nat)
  deriving DecidableEq, Repr

/-- [D] The queue of done events run one microstep at a time, at most `n` more of them. -/
def settle (c : Chart) : Nat → Config → List Name → List Trace → Macro
  | _, k, [], traces => .moved k traces
  | 0, _, _ :: _, _ => .noEnd (2 * c.states.length + 1)
  | n + 1, k, s :: queue, traces =>
    match micro c k ("done." ++ s) with
    | none => settle c n k queue traces
    | some m => settle c n m.cfg (queue ++ m.trace.done) (traces ++ [m.trace])

/-- [D] One admitted event: its microstep, then one per done event raised, until none is left or the bound is met. -/
def runToEnd (c : Chart) (k : Config) (e : Name) : Macro :=
  match micro c k e with
  | none => .noTransition
  | some m => settle c (2 * c.states.length + 1) m.cfg m.trace.done [m.trace]

/-- [D] The configuration after one admitted event. A refused event leaves it as it was. -/
def macrostep (c : Chart) (k : Config) (e : Name) : Config :=
  match runToEnd c k e with
  | .moved k' _ => k'
  | _ => k

/-- [D] The configuration a node starts in: the root entered afresh. -/
def initialConfig (c : Chart) : Config :=
  let enter := entering c [] false c.root
  { active := (documentOrder c).filter (fun s => enter.contains s), history := [] }

/-- [D] The configuration after a list of events. -/
def replayFrom (c : Chart) (k : Config) : List Name → Config := List.foldl (macrostep c) k

/-- [D] The configuration after a list of events from the start. -/
def replay (c : Chart) : List Name → Config := replayFrom c (initialConfig c)

/-! ## What is legal -/

/-- [D] A legal configuration (SCXML 3.11), as `legal` in the TypeScript: the root is active, an active state's parent
    is active, an active compound has exactly one active child and an active parallel has all of its children. -/
def Legal (c : Chart) (a : List Name) : Prop :=
  c.root ∈ a ∧ ∀ s ∈ a, (∀ p ∈ parentOf c s, p ∈ a) ∧
    match kindOf c s with
    | none => False
    | some (.compound _ _) => ((children c s).filter (fun r => a.contains r)).length = 1
    | some .parallel => ((children c s).filter (fun r => a.contains r)).length = (children c s).length
    | some _ => True

instance (c : Chart) (s : Name) (a : List Name) : Decidable (∀ p ∈ parentOf c s, p ∈ a) :=
  match h : parentOf c s with
  | none => isTrue (by simp)
  | some q => if hq : q ∈ a then isTrue (by simpa using hq) else isFalse (by simpa using hq)

instance (c : Chart) (a : List Name) : Decidable (Legal c a) := by
  unfold Legal
  refine @instDecidableAnd _ _ _ (@List.decidableBAll _ _ (fun s => @instDecidableAnd _ _ _ ?_) a)
  split <;> infer_instance

/-- [D] A history a run of the chart can hold: what each state remembers is what it would have remembered on being
    left from some legal configuration it was active in. -/
def LegalHistory (c : Chart) (h : List (Name × List Name)) : Prop :=
  ∀ s m, h.lookup s = some m → ∃ a, Legal c a ∧ s ∈ a ∧ m = remember c a s

/-- [D] A well-formed chart, the rules `kindProblems` holds a kind's tree to: no name twice, a compound root over
    everything, a parent that holds states, a compound that starts in its own child, a parallel with a region, and
    transitions that go to states the chart has. -/
structure Chart.WellFormed (c : Chart) : Prop where
  distinct : (c.states.map (·.name)).Nodup
  rooted : parentOf c c.root = none ∧ isCompound c c.root = true
  reaches : ∀ n ∈ c.states, n.name = c.root ∨ c.root ∈ ancestors c n.name
  housed : ∀ n ∈ c.states, ∀ p ∈ n.parent, isCompound c p = true ∨ kindOf c p = some .parallel
  filled : ∀ n ∈ c.states, match n.kind with
    | .compound initial _ => initial ∈ children c n.name
    | .parallel => children c n.name ≠ []
    | _ => True
  targets : ∀ t ∈ c.trans, t.to ∈ c.states.map (·.name)

/-- [D] A state is done as the standard's isInFinalState says: a compound when an active child is final, a parallel
    when every region is done. -/
inductive AllRegionsFinal (c : Chart) (a : List Name) : Name → Prop where
  | compound (s r : Name) (hs : isCompound c s = true) (hr : r ∈ children c s) (ha : r ∈ a)
      (hf : kindOf c r = some .final) : AllRegionsFinal c a s
  | parallel (s : Name) (hs : kindOf c s = some .parallel) (hr : ∀ r ∈ children c s, AllRegionsFinal c a r) :
      AllRegionsFinal c a s

instance (n : Node) (c : Chart) : Decidable (∀ p ∈ n.parent, isCompound c p = true ∨ kindOf c p = some .parallel) :=
  match n.parent with
  | none => isTrue (by simp)
  | some q => if hq : isCompound c q = true ∨ kindOf c q = some .parallel then isTrue (by simpa using hq) else isFalse (by simpa using hq)

instance (n : Node) (c : Chart) : Decidable (match n.kind with
    | .compound initial _ => initial ∈ children c n.name
    | .parallel => children c n.name ≠ []
    | _ => True) := by split <;> infer_instance

instance (c : Chart) : Decidable c.WellFormed :=
  decidable_of_iff (_ ∧ _ ∧ _ ∧ _ ∧ _ ∧ _)
    ⟨fun ⟨a, b, d, e, f, g⟩ => ⟨a, b, d, e, f, g⟩, fun ⟨a, b, d, e, f, g⟩ => ⟨a, b, d, e, f, g⟩⟩

/-! ## The tree's laws -/

/-- [D] The name is one of the chart's states. -/
def Known (c : Chart) (s : Name) : Prop := ∃ q, kindOf c s = some q

/-- [D] `d` is a state above `s`. -/
abbrev Under (c : Chart) (s d : Name) : Prop := d ∈ ancestors c s

/-- [D] `isDescendant` decides `Under`. -/
theorem isDescendant_iff (c : Chart) (s d : Name) : isDescendant c s d = true ↔ Under c s d := by
  simp [isDescendant]

/-- [D] With distinct names a state is found by its name. -/
theorem node_of_mem {c : Chart} (w : c.WellFormed) {n : Node} (hn : n ∈ c.states) : node? c n.name = some n := by
  have hd := w.distinct
  unfold node?
  generalize c.states = l at hn hd
  induction l with
  | nil => simp at hn
  | cons m l ih =>
    simp only [List.map_cons, List.nodup_cons, List.mem_map, not_exists, not_and] at hd
    rcases List.mem_cons.mp hn with rfl | hn
    · simp
    · have : m.name ≠ n.name := fun h => hd.1 n hn h.symm
      simp [this, ih hn hd.2]

/-- [D] What a lookup finds is a state of the chart with that name. -/
theorem node_mem {c : Chart} {s : Name} {n : Node} (h : node? c s = some n) : n ∈ c.states ∧ n.name = s := by
  unfold node? at h
  exact ⟨List.mem_of_find?_eq_some h, by simpa using List.find?_some h⟩

/-- [D] With distinct names the children of `s` are the states whose parent is `s`. -/
theorem mem_children {c : Chart} (w : c.WellFormed) {x s : Name} : x ∈ children c s ↔ parentOf c x = some s := by
  simp only [children, List.mem_map, List.mem_filter, beq_iff_eq]
  constructor
  · rintro ⟨n, ⟨hn, hp⟩, rfl⟩
    simp [parentOf, node_of_mem w hn, hp]
  · intro h
    simp only [parentOf, Option.bind_eq_some_iff] at h
    obtain ⟨n, hn, hp⟩ := h
    exact ⟨n, ⟨(node_mem hn).1, hp⟩, (node_mem hn).2⟩

/-- [D] Without distinct names a parent still has every state that names it among its children. -/
theorem child_of_parent {c : Chart} {x s : Name} (h : parentOf c x = some s) : x ∈ children c s := by
  simp only [parentOf, Option.bind_eq_some_iff] at h
  obtain ⟨n, hn, hp⟩ := h
  exact List.mem_map.mpr ⟨n, List.mem_filter.mpr ⟨(node_mem hn).1, by simpa using hp⟩, (node_mem hn).2⟩

/-- [D] A known name is a listed one. -/
theorem known_iff {c : Chart} {s : Name} : Known c s ↔ ∃ n ∈ c.states, n.name = s := by
  constructor
  · rintro ⟨q, h⟩
    simp only [kindOf, Option.map_eq_some_iff] at h
    obtain ⟨n, hn, -⟩ := h
    exact ⟨n, node_mem hn⟩
  · rintro ⟨n, hn, rfl⟩
    cases h : node? c n.name with
    | none => simp only [node?, List.find?_eq_none] at h; simpa using h n hn
    | some m => exact ⟨m.kind, by simp [kindOf, h]⟩

/-- [D] A state with a parent is known. -/
theorem known_of_parent {c : Chart} {x p : Name} (h : parentOf c x = some p) : Known c x := by
  simp only [parentOf, Option.bind_eq_some_iff] at h
  obtain ⟨n, hn, -⟩ := h
  exact ⟨n.kind, by simp [kindOf, hn]⟩

/-- [D] A parent is compound or parallel. -/
theorem parent_holds {c : Chart} (w : c.WellFormed) {x p : Name} (h : parentOf c x = some p) :
    isCompound c p = true ∨ kindOf c p = some .parallel := by
  simp only [parentOf, Option.bind_eq_some_iff] at h
  obtain ⟨n, hn, hp⟩ := h
  exact w.housed n (node_mem hn).1 p hp

/-- [D] `isCompound` reads the type. -/
theorem compound_iff {c : Chart} {s : Name} : isCompound c s = true ↔ ∃ i m, kindOf c s = some (.compound i m) := by
  unfold isCompound
  split
  · next i m h => simp [h]
  · next h => simp; intro i m h'; exact h i m h'

/-- [D] A parent is known. -/
theorem parent_known {c : Chart} (w : c.WellFormed) {x p : Name} (h : parentOf c x = some p) : Known c p := by
  rcases parent_holds w h with h | h
  · obtain ⟨i, m, h⟩ := compound_iff.mp h
    exact ⟨_, h⟩
  · exact ⟨_, h⟩

/-- [D] The root is known. -/
theorem root_known {c : Chart} (w : c.WellFormed) : Known c c.root := by
  obtain ⟨i, m, h⟩ := compound_iff.mp w.rooted.2
  exact ⟨_, h⟩

/-- [D] Fuel that reaches the root is fuel enough. -/
theorem above_stable {c : Chart} (w : c.WellFormed) : ∀ (n : Nat) (s : Name),
    s = c.root ∨ c.root ∈ above c n s → above c (n + 1) s = above c n s := by
  intro n
  induction n with
  | zero =>
    rintro s (rfl | h)
    · simp [above, w.rooted.1]
    · simp [above] at h
  | succ n ih =>
    intro s h
    rw [above]
    conv => rhs; rw [above]
    cases hp : parentOf c s with
    | none => rfl
    | some p =>
      have : p = c.root ∨ c.root ∈ above c n p := by
        rcases h with rfl | h
        · rw [w.rooted.1] at hp; cases hp
        · simpa [above, hp, eq_comm] using h
      simp only [ih p this]

/-- [D] A state with no parent has nothing above it. -/
theorem ancestors_none {c : Chart} {s : Name} (h : parentOf c s = none) : ancestors c s = [] := by
  unfold ancestors
  cases c.states.length <;> simp [above, h]

/-- [D] Above a state are its parent and what is above that. -/
theorem ancestors_some {c : Chart} (w : c.WellFormed) {s p : Name} (h : parentOf c s = some p) :
    ancestors c s = p :: ancestors c p := by
  obtain ⟨m, hm, rfl⟩ := known_iff.mp (known_of_parent h)
  have hr := w.reaches m hm
  unfold ancestors at *
  cases hl : c.states.length with
  | zero => simp [List.length_eq_zero_iff.mp hl] at hm
  | succ n =>
    rw [hl] at hr
    have : p = c.root ∨ c.root ∈ above c n p := by
      rcases hr with hr | hr
      · rw [hr, w.rooted.1] at h; cases h
      · simpa [above, h, eq_comm] using hr
    rw [above_stable w n p this]
    simp [above, h]

/-- [D] Below `d` is to have it as parent or to have a parent below it. -/
theorem under_iff {c : Chart} (w : c.WellFormed) {x p d : Name} (h : parentOf c x = some p) :
    Under c x d ↔ d = p ∨ Under c p d := by
  simp [Under, ancestors_some w h]

/-- [D] A state with no parent is below nothing. -/
theorem not_under {c : Chart} {x d : Name} (h : parentOf c x = none) : ¬ Under c x d := by
  simp [Under, ancestors_none h]

/-- [D] No state is deeper than the chart has states. -/
theorem depth_le (c : Chart) (s : Name) : (ancestors c s).length ≤ c.states.length := by
  have : ∀ n s, (above c n s).length ≤ n := by
    intro n
    induction n with
    | zero => simp [above]
    | succ n ih => intro s; rw [above]; split <;> simp [ih]
  exact this _ _

/-- [D] Induction from the root down. -/
theorem down {c : Chart} (w : c.WellFormed) {P : Name → Prop}
    (h : ∀ x, (∀ p, parentOf c x = some p → P p) → P x) (x : Name) : P x := by
  generalize hn : (ancestors c x).length = n
  induction n generalizing x with
  | zero =>
    apply h; intro p hp
    simp [ancestors_some w hp] at hn
  | succ n ih =>
    apply h; intro p hp
    exact ih p (by simpa [ancestors_some w hp] using hn)

/-- [D] Induction from the leaves up. -/
theorem up {c : Chart} (w : c.WellFormed) {P : Name → Prop}
    (h : ∀ x, (∀ k, parentOf c k = some x → P k) → P x) (x : Name) : P x := by
  generalize hn : c.states.length - (ancestors c x).length = n
  induction n generalizing x with
  | zero =>
    apply h; intro k hk
    have := depth_le c k
    simp [ancestors_some w hk] at this; omega
  | succ n ih =>
    apply h; intro k hk
    refine ih k ?_
    simp [ancestors_some w hk]; omega

/-- [D] A state below another has a parent. -/
theorem under_parent {c : Chart} {x d : Name} (h : Under c x d) : ∃ p, parentOf c x = some p := by
  cases hp : parentOf c x with
  | none => exact absurd h (not_under hp)
  | some p => exact ⟨p, rfl⟩

/-- [D] Below is transitive. -/
theorem under_trans {c : Chart} (w : c.WellFormed) {x d e : Name} (h : Under c x d) (h' : Under c d e) : Under c x e := by
  induction x using down w with
  | h x ih =>
    obtain ⟨p, hp⟩ := under_parent h
    rw [under_iff w hp] at h ⊢
    rcases h with rfl | h
    · exact .inr h'
    · exact .inr (ih p hp h)

/-- [D] No state is below itself. -/
theorem under_irrefl {c : Chart} (w : c.WellFormed) (x : Name) : ¬ Under c x x := by
  have : ∀ x d, Under c x d → (ancestors c d).length < (ancestors c x).length := by
    intro x d h
    induction x using down w with
    | h x ih =>
      obtain ⟨p, hp⟩ := under_parent h
      rw [under_iff w hp] at h
      simp only [ancestors_some w hp, List.length_cons]
      rcases h with rfl | h
      · omega
      · have := ih p hp h; omega
  intro h
  exact Nat.lt_irrefl _ (this x x h)

/-- [D] Two states above one state are the same or one is above the other. -/
theorem under_linear {c : Chart} (w : c.WellFormed) {x a b : Name} (ha : Under c x a) (hb : Under c x b) :
    a = b ∨ Under c a b ∨ Under c b a := by
  induction x using down w with
  | h x ih =>
    obtain ⟨p, hp⟩ := under_parent ha
    rw [under_iff w hp] at ha hb
    rcases ha with rfl | ha <;> rcases hb with rfl | hb
    · exact .inl rfl
    · exact .inr (.inl hb)
    · exact .inr (.inr ha)
    · exact ih p hp ha hb

/-- [D] The child of `d` on the way down to `x`. -/
theorem toward {c : Chart} (w : c.WellFormed) {x d : Name} (h : Under c x d) :
    ∃ k, parentOf c k = some d ∧ (x = k ∨ Under c x k) := by
  induction x using down w with
  | h x ih =>
    obtain ⟨p, hp⟩ := under_parent h
    rw [under_iff w hp] at h
    rcases h with rfl | h
    · exact ⟨x, hp, .inl rfl⟩
    · obtain ⟨k, hk, hk'⟩ := ih p hp h
      refine ⟨k, hk, .inr ((under_iff w hp).mpr ?_)⟩
      rcases hk' with rfl | hk'
      · exact .inl rfl
      · exact .inr hk'

/-- [D] Both ends of a chain are known. -/
theorem under_known {c : Chart} (w : c.WellFormed) {x d : Name} (h : Under c x d) : Known c x ∧ Known c d := by
  obtain ⟨p, hp⟩ := under_parent h
  obtain ⟨k, hk, -⟩ := toward w h
  exact ⟨known_of_parent hp, parent_known w hk⟩

/-- [D] Every state but the root is below it. -/
theorem under_root {c : Chart} (w : c.WellFormed) {x : Name} (h : Known c x) (hx : x ≠ c.root) : Under c x c.root := by
  obtain ⟨n, hn, rfl⟩ := known_iff.mp h
  exact (w.reaches n hn).resolve_left hx

/-- [D] Document order lists every state. -/
theorem mem_documentOrder {c : Chart} (w : c.WellFormed) {x : Name} (h : Known c x) : x ∈ documentOrder c := by
  have hs : ∀ n s x k, s ∈ walk c n x → parentOf c k = some s → k ∈ walk c (n + 1) x := by
    intro n
    induction n with
    | zero => simp [walk]
    | succ n ih =>
      intro s x k hs hk
      rw [walk] at hs ⊢
      rcases List.mem_cons.mp hs with rfl | hs
      · exact List.mem_cons_of_mem _ (List.mem_flatMap.mpr ⟨k, (mem_children w).mpr hk, by simp [walk]⟩)
      · obtain ⟨r, hr, hs⟩ := List.mem_flatMap.mp hs
        exact List.mem_cons_of_mem _ (List.mem_flatMap.mpr ⟨r, hr, ih s r k hs hk⟩)
  have hm : ∀ n x s, s ∈ walk c n x → s ∈ walk c (n + 1) x := by
    intro n
    induction n with
    | zero => simp [walk]
    | succ n ih =>
      intro x s hs
      rw [walk] at hs ⊢
      rcases List.mem_cons.mp hs with rfl | hs
      · exact List.mem_cons_self
      · obtain ⟨r, hr, hs⟩ := List.mem_flatMap.mp hs
        exact List.mem_cons_of_mem _ (List.mem_flatMap.mpr ⟨r, hr, ih r s hs⟩)
  have hd : x ∈ walk c ((ancestors c x).length + 1) c.root := by
    induction x using down w with
    | h x ih =>
      by_cases hx : x = c.root
      · subst hx; simp [walk]
      · obtain ⟨p, hp⟩ := under_parent (under_root w h hx)
        rw [ancestors_some w hp]
        exact hs _ p _ x (ih p hp (parent_known w hp)) hp
  have : ∀ m n, m ≤ n → x ∈ walk c m c.root → x ∈ walk c n c.root := by
    intro m n hmn h
    induction hmn with
    | refl => exact h
    | step _ ih => exact hm _ _ _ ih
  exact this _ _ (Nat.succ_le_succ (depth_le c x)) hd

/-! ## Legality as a property of a set -/

/-- [D] What legality asks of one state's children: a compound has exactly one in the set, a parallel all. -/
def Settled (c : Chart) (F : Name → Prop) (x : Name) : Prop :=
  (isCompound c x = true → ∃ k, parentOf c k = some x ∧ F k ∧ ∀ r, parentOf c r = some x → F r → r = k) ∧
  (kindOf c x = some .parallel → ∀ r, parentOf c r = some x → F r)

/-- [D] Only the children of `x` matter to whether it is settled. -/
theorem settled_congr {c : Chart} {F G : Name → Prop} {x : Name}
    (h : ∀ r, parentOf c r = some x → (F r ↔ G r)) (hs : Settled c F x) : Settled c G x := by
  refine ⟨fun hc => ?_, fun hp r hr => (h r hr).mp (hs.2 hp r hr)⟩
  obtain ⟨k, hk, hf, hu⟩ := hs.1 hc
  exact ⟨k, hk, (h k hk).mp hf, fun r hr hg => hu r hr ((h r hr).mpr hg)⟩

/-- [D] A compound is not a parallel. -/
theorem compound_not_parallel {c : Chart} {x : Name} (h : isCompound c x = true) : kindOf c x ≠ some .parallel := by
  obtain ⟨i, m, h⟩ := compound_iff.mp h
  simp [h]

/-- [D] No child is listed twice. -/
theorem children_nodup {c : Chart} (w : c.WellFormed) (s : Name) : (children c s).Nodup :=
  (List.filter_sublist.map _).nodup w.distinct

/-- [D] A list with no name twice has one name exactly when some name is all of it. -/
theorem one_iff {l : List Name} (hl : l.Nodup) : l.length = 1 ↔ ∃ k, k ∈ l ∧ ∀ r ∈ l, r = k := by
  constructor
  · intro h
    obtain ⟨k, rfl⟩ := List.length_eq_one_iff.mp h
    exact ⟨k, by simp⟩
  · rintro ⟨k, hk, hu⟩
    match l, hl, hk, hu with
    | [a], _, _, _ => rfl
    | a :: b :: l, hl, _, hu =>
      have ha := hu a (by simp); have hb := hu b (by simp)
      simp [ha, hb] at hl

/-- [D] `Legal` over a well-formed chart, as the four facts the proofs use. -/
theorem legal_iff {c : Chart} (w : c.WellFormed) (a : List Name) :
    Legal c a ↔ c.root ∈ a ∧ ∀ s ∈ a, Known c s ∧ (∀ p, parentOf c s = some p → p ∈ a) ∧ Settled c (· ∈ a) s := by
  unfold Legal
  refine and_congr_right fun _ => forall_congr' fun s => forall_congr' fun _ => ?_
  have hc : ((children c s).filter (fun r => a.contains r)).length = 1 ↔
      ∃ k, parentOf c k = some s ∧ k ∈ a ∧ ∀ r, parentOf c r = some s → r ∈ a → r = k := by
    rw [one_iff ((children_nodup w s).filter _)]
    simp only [List.mem_filter, mem_children w, List.contains_iff_mem, and_imp, and_assoc]
  have hp : ((children c s).filter (fun r => a.contains r)).length = (children c s).length ↔
      ∀ r, parentOf c r = some s → r ∈ a := by
    rw [List.length_filter_eq_length_iff]
    simp only [mem_children w, List.contains_iff_mem]
  cases hk : kindOf c s with
  | none => simp [Known, hk]
  | some q =>
    have : Known c s := ⟨q, hk⟩
    cases q with
    | compound i m => simp only [this, Settled, isCompound, hk, hc]; simp
    | parallel => simp only [this, Settled, isCompound, hk, hp]; simp
    | _ => simp [this, Settled, isCompound, hk]

/-- [D] In a legal configuration everything above an active state is active. -/
theorem legal_up {c : Chart} (w : c.WellFormed) {a : List Name} (h : Legal c a) {x d : Name} (hx : x ∈ a)
    (hd : Under c x d) : d ∈ a := by
  have h := (legal_iff w a).mp h
  induction x using down w with
  | h x ih =>
    obtain ⟨p, hp⟩ := under_parent hd
    have hpa := (h.2 x hx).2.1 p hp
    rw [under_iff w hp] at hd
    rcases hd with rfl | hd
    · exact hpa
    · exact ih p hp hpa hd

/-- [D] A set that is a legal configuration of the part of the tree at and below `s`. -/
structure Fills (c : Chart) (F : Name → Prop) (s : Name) : Prop where
  top : F s
  inside : ∀ x, F x → Known c x ∧ (x = s ∨ Under c x s)
  parent : ∀ x p, F x → x ≠ s → parentOf c x = some p → F p
  settled : ∀ x, F x → Settled c F x

/-- [D] The same set under another name. -/
theorem Fills.congr {c : Chart} {F G : Name → Prop} {s : Name} (h : ∀ x, F x ↔ G x) (f : Fills c F s) : Fills c G s := by
  have : F = G := funext fun x => propext (h x)
  exact this ▸ f

/-- [D] A filling of each selected child fills the state above them: one child of a compound, every one of a parallel. -/
theorem fills_node {c : Chart} (w : c.WellFormed) {s : Name} (hs : Known c s) (S : Name → Prop) (G : Name → Name → Prop)
    (hS : ∀ k, S k → parentOf c k = some s) (hG : ∀ k, S k → Fills c (G k) k)
    (hc : isCompound c s = true → ∃ k, S k ∧ ∀ r, S r → r = k)
    (hp : kindOf c s = some .parallel → ∀ r, parentOf c r = some s → S r) :
    Fills c (fun x => x = s ∨ ∃ k, S k ∧ G k x) s := by
  have hin : ∀ k x, S k → G k x → Under c x s := by
    intro k x hk hx
    have hks : Under c k s := (under_iff w (hS k hk)).mpr (.inl rfl)
    rcases ((hG k hk).inside x hx).2 with rfl | h
    · exact hks
    · exact under_trans w h hks
  have hkid : ∀ r, parentOf c r = some s → ∀ k, S k → G k r → r = k := by
    intro r hr k hk hx
    rcases ((hG k hk).inside r hx).2 with rfl | h
    · rfl
    · rcases (under_iff w hr).mp h with rfl | h
      · exact absurd ((under_iff w (hS _ hk)).mpr (.inl rfl)) (under_irrefl w _)
      · exact absurd (under_trans w h ((under_iff w (hS _ hk)).mpr (.inl rfl))) (under_irrefl w _)
  refine ⟨.inl rfl, ?_, ?_, ?_⟩
  · rintro x (rfl | ⟨k, hk, hx⟩)
    · exact ⟨hs, .inl rfl⟩
    · exact ⟨((hG k hk).inside x hx).1, .inr (hin k x hk hx)⟩
  · rintro x p (rfl | ⟨k, hk, hx⟩) hne hxp
    · exact absurd rfl hne
    · by_cases h : x = k
      · subst h; rw [hS x hk] at hxp; cases hxp; exact .inl rfl
      · exact .inr ⟨k, hk, (hG k hk).parent x p hx h hxp⟩
  · rintro x (rfl | ⟨k, hk, hx⟩)
    · refine ⟨fun hcx => ?_, fun hpx r hr => .inr ⟨r, hp hpx r hr, (hG r (hp hpx r hr)).top⟩⟩
      obtain ⟨k, hk, hu⟩ := hc hcx
      refine ⟨k, hS k hk, .inr ⟨k, hk, (hG k hk).top⟩, ?_⟩
      rintro r hr (rfl | ⟨j, hj, hx⟩)
      · exact absurd ((under_iff w hr).mpr (.inl rfl)) (under_irrefl w _)
      · rw [hkid r hr j hj hx]; exact hu j hj
    · refine settled_congr ?_ ((hG k hk).settled x hx)
      intro r hr
      have hrx : Under c r x := (under_iff w hr).mpr (.inl rfl)
      have hrk : Under c r k := by
        rcases ((hG k hk).inside x hx).2 with rfl | h
        · exact hrx
        · exact under_trans w hrx h
      refine ⟨fun h => .inr ⟨k, hk, h⟩, ?_⟩
      rintro (rfl | ⟨j, hj, hx'⟩)
      · exact absurd (under_trans w hrx (hin k x hk hx)) (under_irrefl w _)
      · have hjk : j = k := by
          have hrj := ((hG j hj).inside r hx').2
          have e1 := under_iff (d := k) w (hS j hj); have e2 := under_iff (d := j) w (hS k hk)
          have i1 := under_irrefl w k
          have i2 : ¬ Under c s k := fun h => i1 (under_trans w ((under_iff w (hS k hk)).mpr (.inl rfl)) h)
          have i3 : ¬ Under c s j := fun h => under_irrefl w j (under_trans w ((under_iff w (hS j hj)).mpr (.inl rfl)) h)
          have i4 : k ≠ s := fun h => under_irrefl w k ((under_iff w (hS k hk)).mpr (.inl h))
          have i5 : j ≠ s := fun h => under_irrefl w j ((under_iff w (hS j hj)).mpr (.inl h))
          rcases hrj with rfl | hrj
          · exact absurd (e1.mp hrk) (by simp [i4, i2])
          · rcases under_linear w hrj hrk with h | h | h
            · exact h
            · exact absurd (e1.mp h) (by simp [i4, i2])
            · exact absurd (e2.mp h) (by simp [i5, i3])
        subst hjk; exact hx'

/-- [S] The set algebra of one microstep. The active states below some compounds `d`, none inside another, are
    replaced by a filling of each, and the configuration stays legal. -/
theorem splice {c : Chart} (w : c.WellFormed) {ι : Type} (I : ι → Prop) (d : ι → Name) (E : ι → Name → Prop)
    (A F : Name → Prop)
    (hroot : A c.root) (hA : ∀ x, A x → Known c x ∧ (∀ p, parentOf c x = some p → A p) ∧ Settled c A x)
    (hup : ∀ x y, A x → Under c x y → A y)
    (hd : ∀ i, I i → A (d i) ∧ isCompound c (d i) = true)
    (hsep : ∀ i j, I i → I j → i ≠ j → d i ≠ d j ∧ ¬ Under c (d i) (d j))
    (hin : ∀ i x, I i → E i x → Known c x ∧ (Under c x (d i) ∨ x = d i ∨ Under c (d i) x))
    (hpar : ∀ i x p, I i → E i x → Under c x (d i) → parentOf c x = some p → p = d i ∨ E i p)
    (hset : ∀ i x, I i → E i x → Under c x (d i) → Settled c (E i) x)
    (htop : ∀ i, I i → Settled c (E i) (d i))
    (hF : ∀ x, F x ↔ (A x ∧ ∀ i, I i → ¬ Under c x (d i)) ∨ ∃ i, I i ∧ E i x) :
    F c.root ∧ ∀ x, F x → Known c x ∧ (∀ p, parentOf c x = some p → F p) ∧ Settled c F x := by
  have irr := under_irrefl w
  have hdF : ∀ i, I i → ∀ j, I j → ¬ Under c (d i) (d j) := by
    intro i hi j hj h
    by_cases hij : i = j
    · subst hij; exact irr _ h
    · exact (hsep i j hi hj hij).2 h
  -- below `d i`, the new set is `E i`
  have hbelow : ∀ i, I i → ∀ x, Under c x (d i) → (F x ↔ E i x) := by
    intro i hi x hx
    rw [hF]
    refine ⟨?_, fun h => .inr ⟨i, hi, h⟩⟩
    rintro (⟨-, h⟩ | ⟨j, hj, h⟩)
    · exact absurd hx (h i hi)
    · by_cases hij : i = j
      · subst hij; exact h
      · exfalso
        rcases (hin j x hj h).2 with h | rfl | h
        · rcases under_linear w hx h with h | h | h
          · exact (hsep i j hi hj hij).1 h
          · exact hdF i hi j hj h
          · exact hdF j hj i hi h
        · exact hdF j hj i hi hx
        · exact hdF j hj i hi (under_trans w h hx)
  -- anywhere else, it is `A`
  have helse : ∀ x, (∀ i, I i → ¬ Under c x (d i)) → (F x ↔ A x) := by
    intro x hx
    rw [hF]
    refine ⟨?_, fun h => .inl ⟨h, hx⟩⟩
    rintro (⟨h, -⟩ | ⟨j, hj, h⟩)
    · exact h
    · rcases (hin j x hj h).2 with h | rfl | h
      · exact absurd h (hx j hj)
      · exact (hd j hj).1
      · exact hup _ _ (hd j hj).1 h
  refine ⟨(helse _ fun i _ => not_under w.rooted.1).mpr hroot, ?_⟩
  intro x hx
  by_cases hb : ∃ i, I i ∧ Under c x (d i)
  · obtain ⟨i, hi, hxi⟩ := hb
    have hE := (hbelow i hi x hxi).mp hx
    refine ⟨(hin i x hi hE).1, ?_, ?_⟩
    · intro p hp
      rcases hpar i x p hi hE hxi hp with rfl | h
      · exact (helse _ fun j hj => hdF i hi j hj).mpr (hd i hi).1
      · exact (hF p).mpr (.inr ⟨i, hi, h⟩)
    · refine settled_congr ?_ (hset i x hi hE hxi)
      intro r hr
      exact (hbelow i hi r (under_trans w ((under_iff w hr).mpr (.inl rfl)) hxi)).symm
  · have hb : ∀ i, I i → ¬ Under c x (d i) := fun i hi h => hb ⟨i, hi, h⟩
    have hAx := (helse x hb).mp hx
    refine ⟨(hA x hAx).1, ?_, ?_⟩
    · intro p hp
      refine (helse p fun i hi h => hb i hi ((under_iff w hp).mpr (.inr h))).mpr ((hA x hAx).2.1 p hp)
    · by_cases he : ∃ i, I i ∧ x = d i
      · obtain ⟨i, hi, rfl⟩ := he
        refine settled_congr ?_ (htop i hi)
        intro r hr
        exact (hbelow i hi r ((under_iff w hr).mpr (.inl rfl))).symm
      · refine settled_congr ?_ (hA x hAx).2.2
        intro r hr
        refine (helse r fun i hi h => ?_).symm
        rcases (under_iff w hr).mp h with h | h
        · exact he ⟨i, hi, h.symm⟩
        · exact hb i hi h

/-! ## What is entered fills the target -/

/-- [D] A leaf is a known state that is neither compound nor parallel. -/
theorem isLeaf_iff {c : Chart} {s : Name} : isLeaf c s = true ↔ Known c s ∧ isCompound c s = false ∧ kindOf c s ≠ some .parallel := by
  unfold isLeaf isCompound Known
  cases h : kindOf c s with
  | none => simp
  | some q => cases q <;> simp

/-- [D] The active states at and below an active state fill it. -/
theorem legal_fills {c : Chart} (w : c.WellFormed) {a : List Name} (h : Legal c a) {t : Name} (ht : t ∈ a) :
    Fills c (fun x => x ∈ a ∧ (x = t ∨ Under c x t)) t := by
  have hl := ((legal_iff w a).mp h).2
  refine ⟨⟨ht, .inl rfl⟩, fun x hx => ⟨(hl x hx.1).1, hx.2⟩, ?_, ?_⟩
  · intro x p hx hne hp
    refine ⟨(hl x hx.1).2.1 p hp, ?_⟩
    have := (under_iff w hp).mp (hx.2.resolve_left hne)
    exact this.imp Eq.symm id
  · intro x hx
    refine settled_congr ?_ (hl x hx.1).2.2
    intro r hr
    refine ⟨fun h => ⟨h, .inr ?_⟩, fun h => h.1⟩
    rw [under_iff w hr]
    exact hx.2.imp Eq.symm id

/-- [D] Below every active state is an active leaf. -/
theorem leaf_below {c : Chart} (w : c.WellFormed) {a : List Name} (h : Legal c a) (x : Name) (hx : x ∈ a) :
    ∃ r ∈ a, isLeaf c r = true ∧ (r = x ∨ Under c r x) := by
  have hl := ((legal_iff w a).mp h).2
  induction x using up w with
  | h x ih =>
    have step : ∀ k, parentOf c k = some x → k ∈ a → ∃ r ∈ a, isLeaf c r = true ∧ (r = x ∨ Under c r x) := by
      intro k hk hka
      obtain ⟨r, hr, hrl, hrk⟩ := ih k hk hka
      have hkx : Under c k x := (under_iff w hk).mpr (.inl rfl)
      refine ⟨r, hr, hrl, .inr ?_⟩
      rcases hrk with rfl | h
      · exact hkx
      · exact under_trans w h hkx
    by_cases hc : isCompound c x = true
    · obtain ⟨k, hk, hka, -⟩ := (hl x hx).2.2.1 hc
      exact step k hk hka
    · by_cases hp : kindOf c x = some .parallel
      · obtain ⟨n, hn, rfl⟩ := known_iff.mp (hl x hx).1
        have hne := w.filled n hn
        have hk : n.kind = .parallel := by simpa [kindOf, node_of_mem w hn] using hp
        simp only [hk] at hne
        obtain ⟨r, hr⟩ := List.exists_mem_of_ne_nil _ hne
        have hr := (mem_children w).mp hr
        exact step r hr ((hl _ hx).2.2.2 hp r hr)
      · exact ⟨x, hx, isLeaf_iff.mpr ⟨(hl x hx).1, by simpa using hc, hp⟩, .inl rfl⟩

/-- [D] The path a deep history enters from a leaf `r` up to `t`. -/
theorem mem_path {c : Chart} (w : c.WellFormed) {t : Name} (r x : Name) (hr : Under c r t) :
    x ∈ (r :: ancestors c r).takeWhile (fun a => a != t) ↔ (x = r ∨ Under c r x) ∧ Under c x t := by
  have irr := under_irrefl w
  induction r using down w with
  | h r ih =>
    obtain ⟨p, hp⟩ := under_parent hr
    have hrt : r ≠ t := fun h => irr t (h ▸ hr)
    rw [List.takeWhile_cons_of_pos (by simpa using hrt), List.mem_cons, ancestors_some w hp, under_iff w hp]
    rcases (under_iff w hp).mp hr with rfl | h
    · rw [List.takeWhile_cons_of_neg (by simp)]
      constructor
      · rintro (rfl | h)
        · exact ⟨.inl rfl, hr⟩
        · simp at h
      · rintro ⟨rfl | rfl | h, h'⟩
        · exact .inl rfl
        · exact absurd h' (irr _)
        · exact absurd (under_trans w h h') (irr _)
    · rw [show x ∈ (p :: ancestors c p).takeWhile (fun a => a != t) ↔ (x = p ∨ Under c p x) ∧ Under c x t from ih p hp h]
      constructor
      · rintro (rfl | h)
        · exact ⟨.inl rfl, hr⟩
        · exact ⟨.inr h.1, h.2⟩
      · rintro ⟨rfl | h, h'⟩
        · exact .inl rfl
        · exact .inr ⟨h, h'⟩

/-- [D] What a deep history keeps. -/
theorem remember_deep {c : Chart} {a : List Name} {s i : Name} (h : kindOf c s = some (.compound i (some .deep))) :
    remember c a s = a.filter (fun x => isDescendant c x s && isLeaf c x) := by simp [remember, h]

/-- [D] What a shallow history keeps. -/
theorem remember_shallow {c : Chart} {a : List Name} {s i : Name} (h : kindOf c s = some (.compound i (some .shallow))) :
    remember c a s = a.filter (fun x => parentOf c x == some s) := by simp [remember, h]

/-- [D] The leaves a deep history remembers, with the states between, are what was active below it. -/
theorem deep_path {c : Chart} (w : c.WellFormed) {a : List Name} (h : Legal c a) {t i : Name}
    (hk : kindOf c t = some (.compound i (some .deep))) (x : Name) :
    (∃ r ∈ remember c a t, x ∈ (r :: ancestors c r).takeWhile (fun b => b != t)) ↔ x ∈ a ∧ Under c x t := by
  rw [remember_deep hk]
  simp only [List.mem_filter, Bool.and_eq_true, isDescendant_iff]
  constructor
  · rintro ⟨r, ⟨hr, hrt, -⟩, hx⟩
    obtain ⟨hx, hxt⟩ := (mem_path w r x hrt).mp hx
    refine ⟨?_, hxt⟩
    rcases hx with rfl | hx
    · exact hr
    · exact legal_up w h hr hx
  · rintro ⟨hx, hxt⟩
    obtain ⟨r, hr, hrl, hrx⟩ := leaf_below w h x hx
    have hrt : Under c r t := by
      rcases hrx with rfl | h
      · exact hxt
      · exact under_trans w h hxt
    exact ⟨r, ⟨hr, hrt, hrl⟩, (mem_path w r x hrt).mpr ⟨hrx.imp Eq.symm id, hxt⟩⟩

/-- [D] What a legal history recalls was left from a legal configuration. -/
theorem recalled_legal {c : Chart} {h : List (Name × List Name)} (hh : LegalHistory c h) {t r : Name} {rs : List Name}
    (hr : recalled h t = r :: rs) : ∃ a, Legal c a ∧ t ∈ a ∧ r :: rs = remember c a t := by
  unfold recalled at hr
  cases hl : h.lookup t with
  | none => simp [hl] at hr
  | some m => simp only [hl, Option.getD_some] at hr; subst hr; exact hh t _ hl

/-- [S] What a target enters fills it: a legal configuration of the part of the tree at and below it. -/
theorem entrySet_fills {c : Chart} (w : c.WellFormed) {h : List (Name × List Name)} (hh : LegalHistory c h) :
    ∀ (n : Nat) (useHistory : Bool) (t : Name), Known c t → c.states.length < n + (ancestors c t).length →
      Fills c (· ∈ entrySet c h n useHistory t) t := by
  intro n
  induction n with
  | zero => intro u t _ hn; have := depth_le c t; omega
  | succ n ih =>
    intro u t ht hn
    have hdep : ∀ k, parentOf c k = some t → c.states.length < n + (ancestors c k).length := by
      intro k hk; rw [ancestors_some w hk, List.length_cons]; omega
    have one : ∀ (k : Name) (l : List Name), parentOf c k = some t → (∀ x, x ∈ l ↔ x ∈ entrySet c h n false k) →
        kindOf c t ≠ some .parallel → Fills c (· ∈ t :: l) t := by
      intro k l hk hl hp
      refine (fills_node w ht (· = k) (fun k x => x ∈ entrySet c h n false k) (fun _ e => e ▸ hk)
        (fun _ e => e ▸ ih false k (known_of_parent hk) (hdep k hk)) (fun _ => ⟨k, rfl, fun _ h => h⟩)
        (fun h => absurd h hp)).congr ?_
      intro x; simp [hl]
    cases hk : kindOf c t with
    | none => obtain ⟨q, hq⟩ := ht; simp [hk] at hq
    | some q =>
      cases q with
      | atomic =>
        have := fills_node w ht (fun _ => False) (fun _ _ => False) (by simp) (by simp) (by simp [isCompound, hk]) (by simp [hk])
        exact this.congr (by simp [entrySet, hk])
      | final =>
        have := fills_node w ht (fun _ => False) (fun _ _ => False) (by simp) (by simp) (by simp [isCompound, hk]) (by simp [hk])
        exact this.congr (by simp [entrySet, hk])
      | parallel =>
        refine (fills_node w ht (fun k => parentOf c k = some t) (fun k x => x ∈ entrySet c h n u k) (fun _ h => h)
          (fun k hk' => ih u k (known_of_parent hk') (hdep k hk')) (by simp [isCompound, hk]) (fun _ _ h => h)).congr ?_
        intro x; simp [entrySet, hk, mem_children w]
      | compound i m =>
        have hi : parentOf c i = some t := by
          obtain ⟨nd, hnd, rfl⟩ := known_iff.mp ht
          have := w.filled nd hnd
          have hk' : nd.kind = .compound i m := by simpa [kindOf, node_of_mem w hnd] using hk
          simp only [hk'] at this
          exact (mem_children w).mp this
        have hnp : kindOf c t ≠ some .parallel := by simp [hk]
        simp only [entrySet, hk]
        split
        · exact one i _ hi (fun _ => Iff.rfl) hnp
        · next r rs hr =>
          have hr : recalled h t = r :: rs := by
            cases u <;> simp at hr; exact hr
          obtain ⟨a, ha, hta, hm⟩ := recalled_legal hh hr
          rw [hm]
          match m with
          | none => simp [remember, hk] at hm
          | some .deep =>
            refine (legal_fills w ha hta).congr ?_
            intro x
            have := deep_path w ha hk x
            simp only [ite_true, List.mem_cons, List.mem_flatMap, this]
            constructor
            · rintro ⟨hx, rfl | h⟩
              · exact .inl rfl
              · exact .inr ⟨hx, h⟩
            · rintro (rfl | h)
              · exact ⟨hta, .inl rfl⟩
              · exact ⟨h.1, .inr h.2⟩
          | some .shallow =>
            obtain ⟨k, hk', hka, hu⟩ := (((legal_iff w a).mp ha).2 t hta).2.2.1 (by simp [isCompound, hk])
            rw [ite_eq_right (by simp)]
            refine one k _ hk' ?_ hnp
            intro x
            simp only [remember_shallow hk, List.mem_flatMap, List.mem_filter, beq_iff_eq]
            constructor
            · rintro ⟨r, ⟨⟨hra, hr⟩, -⟩, hx⟩
              rw [hu r hr hra] at hx; exact hx
            · intro hx; exact ⟨k, ⟨⟨hka, hk'⟩, hk'⟩, hx⟩

/-- [D] `entrySet_fills` with the fuel the machine gives it. -/
theorem entering_fills {c : Chart} (w : c.WellFormed) {h : List (Name × List Name)} (hh : LegalHistory c h)
    (useHistory : Bool) {t : Name} (ht : Known c t) : Fills c (· ∈ entering c h useHistory t) t :=
  entrySet_fills w hh _ _ _ ht (by omega)

/-- [D] A node that remembers nothing has a legal history. -/
theorem legalHistory_nil (c : Chart) : LegalHistory c [] := by intro s m h; simp at h

/-- [S] A node starts in a legal configuration. -/
theorem init_legal (c : Chart) (h : c.WellFormed) : Legal c (initialConfig c).active := by
  have f := entering_fills h (legalHistory_nil c) false (root_known h)
  have hm : ∀ x, x ∈ (initialConfig c).active ↔ x ∈ entering c [] false c.root := by
    intro x
    simp only [initialConfig, List.mem_filter, List.contains_iff_mem]
    exact ⟨fun h => h.2, fun hx => ⟨mem_documentOrder h (f.inside x hx).1, hx⟩⟩
  rw [legal_iff h]
  have f := f.congr fun x => (hm x).symm
  refine ⟨f.top, fun s hs => ⟨(f.inside s hs).1, fun p hp => ?_, f.settled s hs⟩⟩
  exact f.parent s p hs (fun e => by rw [e, h.rooted.1] at hp; cases hp) hp

/-! ## What one transition enters fills its domain -/

/-- [D] What the proofs know of one transition that is taken: its target, its domain `d`, the active states `still`
    there after the exits, and where the target lies against the domain. The last case is a target's history whose
    remembered states all lie in a domain below the target. -/
structure Scope (c : Chart) (h : List (Name × List Name)) (still : List Name) (d : Name) (t : Trans) : Prop where
  target : Known c t.to
  compound : isCompound c d = true
  kept : ∀ x, x = d ∨ Under c d x → x ∈ still
  gone : ∀ x, Under c x d → x ∉ still
  place : Under c t.to d ∨ t.to = d ∨ (Under c d t.to ∧ d ∈ entering c h t.history t.to ∧
    ∀ x ∈ entering c h t.history t.to, Under c x d ∨ x = d ∨ Under c d x)

/-- [D] A region to enter beside the way down: its parallel parent is above the target and no longer active. -/
def Beside (c : Chart) (still : List Name) (t : Trans) (r : Name) : Prop :=
  (∃ a, Under c t.to a ∧ kindOf c a = some .parallel ∧ a ∉ still ∧ parentOf c r = some a) ∧ r ≠ t.to ∧ ¬ Under c t.to r

/-- [D] Every state one transition enters, or finds active on its way. -/
def Enters (c : Chart) (h : List (Name × List Name)) (still : List Name) (d : Name) (t : Trans) (x : Name) : Prop :=
  x ∈ entering c h t.history t.to ∨ (Under c t.to x ∧ Under c x d) ∨ ∃ r, Beside c still t r ∧ x ∈ entering c h false r

variable {c : Chart} {h : List (Name × List Name)} {still : List Name} {d : Name} {t : Trans}

/-- [D] A child at or below `y` is `y`, or its parent is at or below it. -/
theorem under_child (w : c.WellFormed) {x a y : Name} (hp : parentOf c x = some a) (h : x = y ∨ Under c x y) :
    x = y ∨ a = y ∨ Under c a y := h.imp id fun h => ((under_iff w hp).mp h).imp Eq.symm id

/-- [D] A region beside the way down is below the domain. -/
theorem beside_under (w : c.WellFormed) (s : Scope c h still d t) {r : Name} (hr : Beside c still t r) : Under c r d := by
  obtain ⟨⟨a, hta, hpar, hns, hra⟩, -, -⟩ := hr
  have had : Under c a d := by
    have hne : a ≠ d := fun e => compound_not_parallel s.compound (e ▸ hpar)
    have hnd : ¬ Under c d a := fun h => hns (s.kept a (.inr h))
    rcases s.place with hp | hp | hp
    · exact (under_linear w hta hp).resolve_left hne |>.resolve_right hnd
    · exact absurd (hp ▸ hta) hnd
    · exact absurd (under_trans w hp.1 hta) hnd
  exact (under_iff w hra).mpr (.inr had)

/-- [D] Two regions beside the way down never lie one inside the other. -/
theorem beside_apart (w : c.WellFormed) {r r' : Name} (hr : Beside c still t r) (hr' : Beside c still t r')
    (h : r = r' ∨ Under c r r') : r = r' := by
  obtain ⟨⟨a, hta, -, -, hra⟩, -, -⟩ := hr
  rcases under_child w hra h with h | rfl | h
  · exact h
  · exact absurd hta hr'.2.2
  · exact absurd (under_trans w hta h) hr'.2.2

/-- [D] A region beside the way down is not at or below the target. -/
theorem beside_not_target (w : c.WellFormed) {r : Name} (hr : Beside c still t r) : ¬ (r = t.to ∨ Under c r t.to) := by
  obtain ⟨⟨a, hta, -, -, hra⟩, hne, -⟩ := hr
  intro h
  rcases under_child w hra h with h | rfl | h
  · exact hne h
  · exact under_irrefl w _ hta
  · exact under_irrefl w _ (under_trans w h hta)

/-- [S] When the target lies below the domain, what is entered fills the domain. -/
theorem enters_below (w : c.WellFormed) (hh : LegalHistory c h) (s : Scope c h still d t) (hd : Under c t.to d) :
    (∀ x, Enters c h still d t x → Known c x ∧ Under c x d) ∧
    (∀ x p, Enters c h still d t x → parentOf c x = some p → p = d ∨ Enters c h still d t p) ∧
    (∀ x, (x = d ∨ Enters c h still d t x) → Settled c (Enters c h still d t) x) := by
  have irr := under_irrefl w
  have ft := entering_fills w hh t.history s.target
  have fr : ∀ {r}, Beside c still t r → Fills c (· ∈ entering c h false r) r := by
    intro r hr
    obtain ⟨⟨a, -, -, -, hra⟩, -, -⟩ := hr
    exact entering_fills w hh false (known_of_parent hra)
  -- on the way down, the one child entered is the one toward the target
  have way : ∀ x k r, (x = d ∨ Under c x d) → Under c t.to x → isCompound c x = true → parentOf c k = some x →
      (t.to = k ∨ Under c t.to k) → parentOf c r = some x → Enters c h still d t r → r = k := by
    intro x k r hxd hx hc hk hkt hr hE
    have same : (t.to = r ∨ Under c t.to r) → r = k := by
      intro hrt
      have hrk : r = k ∨ Under c r k ∨ Under c k r := by
        rcases hrt with rfl | hrt <;> rcases hkt with rfl | hkt
        · exact .inl rfl
        · exact .inr (.inl hkt)
        · exact .inr (.inr hrt)
        · exact under_linear w hrt hkt
      rcases hrk with h | h | h
      · exact h
      · rcases (under_iff w hr).mp h with rfl | h
        · exact absurd ((under_iff w hk).mpr (.inl rfl)) (irr _)
        · exact absurd (under_trans w ((under_iff w hk).mpr (.inl rfl)) h) (irr _)
      · rcases (under_iff w hk).mp h with rfl | h
        · exact absurd ((under_iff w hr).mpr (.inl rfl)) (irr _)
        · exact absurd (under_trans w ((under_iff w hr).mpr (.inl rfl)) h) (irr _)
    rcases hE with hE | hE | ⟨b, hb, hE⟩
    · rcases under_child w hr (ft.inside r hE).2 with h | rfl | h
      · exact same (.inl h.symm)
      · exact absurd hx (irr _)
      · exact absurd (under_trans w hx h) (irr _)
    · exact same (.inr hE.1)
    · rcases under_child w hr ((fr hb).inside r hE).2 with rfl | rfl | h
      · obtain ⟨⟨a, -, hpar, -, hra⟩, -, -⟩ := hb
        rw [hr] at hra; cases hra
        exact absurd hpar (compound_not_parallel hc)
      · exact absurd hx hb.2.2
      · exact absurd (under_trans w hx h) hb.2.2
  refine ⟨?_, ?_, ?_⟩
  · rintro x (hx | hx | ⟨r, hr, hx⟩)
    · obtain ⟨hk, h⟩ := ft.inside x hx
      refine ⟨hk, ?_⟩
      rcases h with rfl | h
      · exact hd
      · exact under_trans w h hd
    · exact ⟨(under_known w hx.2).1, hx.2⟩
    · obtain ⟨hk, h⟩ := (fr hr).inside x hx
      refine ⟨hk, ?_⟩
      rcases h with rfl | h
      · exact beside_under w s hr
      · exact under_trans w h (beside_under w s hr)
  · have onway : ∀ x p, Under c x d → (t.to = x ∨ Under c t.to x) → parentOf c x = some p → p = d ∨ Enters c h still d t p := by
      intro x p hxd hx hp
      rcases (under_iff w hp).mp hxd with rfl | h
      · exact .inl rfl
      · refine .inr (.inr (.inl ⟨?_, h⟩))
        have : Under c x p := (under_iff w hp).mpr (.inl rfl)
        rcases hx with rfl | hx
        · exact this
        · exact under_trans w hx this
    rintro x p (hx | hx | ⟨r, hr, hx⟩) hp
    · by_cases hxt : x = t.to
      · subst hxt; exact onway _ p hd (.inl rfl) hp
      · exact .inr (.inl (ft.parent x p hx hxt hp))
    · exact onway x p hx.2 (.inr hx.1) hp
    · by_cases hxr : x = r
      · subst hxr
        have hxd := beside_under w s hr
        obtain ⟨⟨a, hta, -, -, hra⟩, -, -⟩ := hr
        rw [hp] at hra; cases hra
        exact ((under_iff w hp).mp hxd).imp Eq.symm fun h => .inr (.inl ⟨hta, h⟩)
      · exact .inr (.inr (.inr ⟨r, hr, (fr hr).parent x p hx hxr hp⟩))
  · have onway : ∀ x, (x = d ∨ Under c x d) → Under c t.to x → Settled c (Enters c h still d t) x := by
      intro x hxd hx
      have below : ∀ r, parentOf c r = some x → Under c r d := by
        intro r hr
        exact (under_iff w hr).mpr (hxd.imp Eq.symm id)
      refine ⟨fun hc => ?_, fun hp r hr => ?_⟩
      · obtain ⟨k, hk, hkt⟩ := toward w hx
        refine ⟨k, hk, ?_, fun r hr hE => way x k r hxd hx hc hk hkt hr hE⟩
        rcases hkt with rfl | hkt
        · exact .inl ft.top
        · exact .inr (.inl ⟨hkt, below k hk⟩)
      · by_cases h1 : r = t.to
        · subst h1; exact .inl ft.top
        · by_cases h2 : Under c t.to r
          · exact .inr (.inl ⟨h2, below r hr⟩)
          · have hxd : Under c x d := hxd.resolve_left fun e => compound_not_parallel s.compound (e ▸ hp)
            have hb : Beside c still t r := ⟨⟨x, hx, hp, s.gone x hxd, hr⟩, h1, h2⟩
            exact .inr (.inr ⟨r, hb, (fr hb).top⟩)
    rintro x (rfl | hx | hx | ⟨r, hr, hx⟩)
    · exact onway _ (.inl rfl) hd
    · refine settled_congr ?_ (ft.settled x hx)
      intro k hk
      have hkt : Under c k t.to := (under_iff w hk).mpr ((ft.inside x hx).2.imp Eq.symm id)
      refine ⟨.inl, ?_⟩
      rintro (h | h | ⟨b, hb, h⟩)
      · exact h
      · exact absurd (under_trans w hkt h.1) (irr _)
      · exfalso
        have nt := beside_not_target w hb
        rcases ((fr hb).inside k h).2 with rfl | h
        · exact nt (.inr hkt)
        · rcases under_linear w hkt h with e | h | h
          · exact nt (.inl e.symm)
          · exact hb.2.2 h
          · exact nt (.inr h)
    · exact onway x (.inr hx.2) hx.1
    · refine settled_congr ?_ ((fr hr).settled x hx)
      intro k hk
      have hkr : Under c k r := (under_iff w hk).mpr (((fr hr).inside x hx).2.imp Eq.symm id)
      have nt := beside_not_target w hr
      refine ⟨fun h => .inr (.inr ⟨r, hr, h⟩), ?_⟩
      rintro (h | h | ⟨b, hb, h⟩)
      · exfalso
        rcases (ft.inside k h).2 with rfl | h
        · exact hr.2.2 hkr
        · rcases under_linear w hkr h with e | h | h
          · exact nt (.inl e)
          · exact nt (.inr h)
          · exact hr.2.2 h
      · exact absurd (under_trans w h.1 hkr) hr.2.2
      · have : b = r := by
          rcases ((fr hb).inside k h).2 with rfl | h
          · exact beside_apart w hb hr (.inr hkr)
          · rcases under_linear w hkr h with e | h | h
            · exact e.symm
            · exact (beside_apart w hr hb (.inr h)).symm
            · exact beside_apart w hb hr (.inr h)
        subst this; exact h

/-- [S] What one transition enters is a legal filling of its domain, wherever its target lies. -/
theorem enters_fills (w : c.WellFormed) (hh : LegalHistory c h) (s : Scope c h still d t) :
    (∀ x, Enters c h still d t x → Known c x ∧ (Under c x d ∨ x = d ∨ Under c d x)) ∧
    (∀ x p, Enters c h still d t x → Under c x d → parentOf c x = some p → p = d ∨ Enters c h still d t p) ∧
    (∀ x, Enters c h still d t x → Under c x d → Settled c (Enters c h still d t) x) ∧
    Settled c (Enters c h still d t) d := by
  by_cases hd : Under c t.to d
  · obtain ⟨a, b, e⟩ := enters_below w hh s hd
    exact ⟨fun x hx => ⟨(a x hx).1, .inl (a x hx).2⟩, fun x p hx _ hp => b x p hx hp, fun x hx _ => e x (.inr hx), e d (.inl rfl)⟩
  · have ft := entering_fills w hh t.history s.target
    have hda : t.to = d ∨ Under c d t.to := (s.place.resolve_left hd).imp id (·.1)
    have only : ∀ x, Enters c h still d t x ↔ x ∈ entering c h t.history t.to := by
      refine fun x => ⟨?_, .inl⟩
      rintro (h | h | ⟨r, hr, -⟩)
      · exact h
      · exact absurd (under_trans w h.1 h.2) hd
      · obtain ⟨⟨a, hta, -, hns, -⟩, -, -⟩ := hr
        refine absurd (s.kept a (.inr ?_)) hns
        rcases hda with e | h
        · exact e ▸ hta
        · exact under_trans w h hta
    have hin : d ∈ entering c h t.history t.to ∧ ∀ x ∈ entering c h t.history t.to, Under c x d ∨ x = d ∨ Under c d x := by
      rcases s.place with h | h | h
      · exact absurd h hd
      · subst h; exact ⟨ft.top, fun x hx => (ft.inside x hx).2.symm.imp id .inl⟩
      · exact h.2
    refine ⟨fun x hx => ⟨(ft.inside x ((only x).mp hx)).1, hin.2 x ((only x).mp hx)⟩, ?_, ?_, ?_⟩
    · intro x p hx hxd hp
      refine .inr ((only p).mpr (ft.parent x p ((only x).mp hx) ?_ hp))
      rintro rfl; exact hd hxd
    · intro x hx _
      exact settled_congr (fun r _ => (only r).symm) (ft.settled x ((only x).mp hx))
    · exact settled_congr (fun r _ => (only r).symm) (ft.settled d hin.1)

/-- [D] The fold over the regions beside the way down, as a set. A region already there adds nothing new. -/
theorem fold_beside (E : Name → List Name) (skip : Name → Bool) (to x : Name) : ∀ (l acc : List Name), to ∈ acc →
    (∀ r ∈ l, r ≠ to → skip r = false → r ∈ acc → ∀ y ∈ E r, y ∈ acc) →
    (∀ r ∈ l, ∀ r' ∈ l, r ≠ to → skip r = false → r' ≠ to → skip r' = false → r ∈ E r' → r = r') →
    (x ∈ l.foldl (fun acc r => if acc.contains r || skip r then acc else acc ++ E r) acc ↔
      x ∈ acc ∨ ∃ r ∈ l, r ≠ to ∧ skip r = false ∧ x ∈ E r) := by
  intro l
  induction l with
  | nil => simp
  | cons r l ih =>
    intro acc hto h1 h2
    rw [List.foldl_cons]
    have h2' := fun a ha b hb => h2 a (List.mem_cons_of_mem r ha) b (List.mem_cons_of_mem r hb)
    by_cases hr : (acc.contains r || skip r) = true
    · rw [ite_eq_left hr, ih acc hto (fun a ha => h1 a (List.mem_cons_of_mem r ha)) h2']
      simp only [Bool.or_eq_true, List.contains_iff_mem] at hr
      constructor
      · rintro (h | ⟨a, ha, h⟩)
        · exact .inl h
        · exact .inr ⟨a, List.mem_cons_of_mem r ha, h⟩
      · rintro (h | ⟨a, ha, hat, has, h⟩)
        · exact .inl h
        · rcases List.mem_cons.mp ha with rfl | ha
          · refine .inl (h1 a List.mem_cons_self hat has (hr.resolve_right ?_) x h)
            simp [has]
          · exact .inr ⟨a, ha, hat, has, h⟩
    · rw [ite_eq_right hr]
      simp only [Bool.or_eq_true, List.contains_iff_mem, not_or, Bool.not_eq_true] at hr
      have hrt : r ≠ to := fun e => hr.1 (e ▸ hto)
      rw [ih (acc ++ E r) (List.mem_append_left _ hto) ?_ h2']
      · simp only [List.mem_append, List.mem_cons, exists_eq_or_imp, hr.2, hrt, ne_eq, not_false_eq_true, true_and, or_assoc]
      · intro a ha hat has hmem y hy
        rcases List.mem_append.mp hmem with h | h
        · exact List.mem_append_left _ (h1 a (List.mem_cons_of_mem r ha) hat has h y hy)
        · have := h2 a (List.mem_cons_of_mem r ha) r List.mem_cons_self hat has hrt hr.2 h
          subst this; exact List.mem_append_right _ hy

/-- [D] What `enterFor` adds is `Enters`, whatever transitions with other domains added before. -/
theorem mem_enterFor (w : c.WellFormed) (hh : LegalHistory c h) (s : Scope c h still d t) (enter : List Name)
    (hb : ∀ x ∈ enter, (∀ y, Enters c h still d t y → y ∈ enter) ∨
      ∃ e, d ≠ e ∧ ¬ Under c e d ∧ ¬ Under c d e ∧ (Under c x e ∨ x = e ∨ Under c e x)) (x : Name) :
    x ∈ enterFor c h still d enter t ↔ x ∈ enter ∨ Enters c h still d t x := by
  have ft := entering_fills w hh t.history s.target
  have hl : ∀ r, r ∈ ((ancestors c t.to).filter (fun a => kindOf c a == some .parallel && !still.contains a)).flatMap (children c) ↔
      ∃ a, Under c t.to a ∧ kindOf c a = some .parallel ∧ a ∉ still ∧ parentOf c r = some a := by
    intro r
    simp only [List.mem_flatMap, List.mem_filter, Bool.and_eq_true, beq_iff_eq, Bool.not_eq_true', mem_children w,
      ← Bool.not_eq_true, List.contains_iff_mem, and_assoc]
  have beside : ∀ r, (∃ a, Under c t.to a ∧ kindOf c a = some .parallel ∧ a ∉ still ∧ parentOf c r = some a) → r ≠ t.to →
      isDescendant c t.to r = false → Beside c still t r := by
    intro r hr hne hs
    exact ⟨hr, hne, fun h => by simp [(isDescendant_iff c t.to r).mpr h] at hs⟩
  unfold enterFor
  rw [fold_beside (entering c h false) (isDescendant c t.to) t.to x]
  · simp only [List.mem_append, List.mem_filter, isDescendant_iff, hl, or_assoc, Enters]
    refine or_congr_right (or_congr_right (or_congr_right ?_))
    constructor
    · rintro ⟨r, hr, hne, hs, hx⟩; exact ⟨r, beside r hr hne hs, hx⟩
    · rintro ⟨r, ⟨hr, hne, hs⟩, hx⟩
      exact ⟨r, hr, hne, by simpa [← Bool.not_eq_true, isDescendant_iff] using hs, hx⟩
  · exact List.mem_append_left _ (List.mem_append_right _ ft.top)
  · intro r hr hne hs hmem y hy
    have hbr := beside r ((hl r).mp hr) hne hs
    simp only [List.mem_append, List.mem_filter, isDescendant_iff] at hmem ⊢
    rcases hmem with (hmem | hmem) | hmem
    · rcases hb r hmem with h | ⟨e, hde, h1, h2, hre⟩
      · exact .inl (.inl (h y (.inr (.inr ⟨r, hbr, hy⟩))))
      · exfalso
        have hrd := beside_under w s hbr
        rcases hre with hre | rfl | hre
        · rcases under_linear w hrd hre with h | h | h
          · exact hde h
          · exact h2 h
          · exact h1 h
        · exact h1 hrd
        · exact h1 (under_trans w hre hrd)
    · exact absurd (ft.inside r hmem).2 (beside_not_target w hbr)
    · exact absurd hmem.1 hbr.2.2
  · intro r hr r' hr' hne hs hne' hs' hmem
    have hb' := beside r' ((hl r').mp hr') hne' hs'
    obtain ⟨a, -, -, -, hra⟩ := (hl r').mp hr'
    exact beside_apart w (beside r ((hl r).mp hr) hne hs) hb'
      ((entering_fills w hh false (known_of_parent hra)).inside r hmem).2

/-! ## The transitions taken -/

/-- [D] What a transition leaves. -/
theorem mem_exitSet {k : Config} {x : Name} :
    x ∈ exitSet c k t ↔ t.stay = false ∧ x ∈ k.active ∧ Under c x (domain c k.history t) := by
  unfold exitSet
  cases t.stay <;> simp [isDescendant_iff]

/-- [D] Two transitions conflict when some state is in both exit sets. -/
theorem conflicts_iff {k : Config} {u : Trans} : conflicts c k t u = true ↔ ∃ x, x ∈ exitSet c k t ∧ x ∈ exitSet c k u := by
  simp only [conflicts, List.any_eq_true, List.contains_iff_mem]
  exact exists_congr fun x => and_comm

/-- [D] The transitions chosen were each picked, and no two of them leave the same state. -/
theorem chosen_spec (c : Chart) (k : Config) (e : Name) :
    (∀ t ∈ chosen c k e, t ∈ picks c k e) ∧ ∀ t ∈ chosen c k e, ∀ u ∈ chosen c k e, t ≠ u → conflicts c k t u = false := by
  have key : ∀ (l acc : List Trans), (∀ t ∈ l, t ∈ picks c k e) →
      ((∀ t ∈ acc, t ∈ picks c k e) ∧ ∀ t ∈ acc, ∀ u ∈ acc, t ≠ u → conflicts c k t u = false) →
      ((∀ t ∈ l.foldl (choose c k) acc, t ∈ picks c k e) ∧
        ∀ t ∈ l.foldl (choose c k) acc, ∀ u ∈ l.foldl (choose c k) acc, t ≠ u → conflicts c k t u = false) := by
    intro l
    induction l with
    | nil => intro acc _ h; exact h
    | cons t l ih =>
      intro acc hl h
      refine ih _ (fun u hu => hl u (List.mem_cons_of_mem t hu)) ?_
      unfold choose
      split
      · have comm : ∀ u, conflicts c k u t = conflicts c k t u := by
          intro u
          rw [Bool.eq_iff_iff, conflicts_iff, conflicts_iff]
          exact exists_congr fun x => and_comm
        simp only [List.mem_append, List.mem_filter, List.mem_singleton, Bool.not_eq_true']
        refine ⟨?_, ?_⟩
        · rintro u (hu | rfl)
          · exact h.1 u hu.1
          · exact hl u List.mem_cons_self
        · rintro u (hu | rfl) v (hv | rfl) hne
          · exact h.2 u hu.1 v hv.1 hne
          · rw [comm]; exact hu.2
          · exact hv.2
          · exact absurd rfl hne
      · exact h
  exact key _ _ (fun _ h => h) ⟨by simp, by simp⟩

/-- [D] A transition that is picked is the chart's own, from a state that is active. -/
theorem mem_picks (w : c.WellFormed) {k : Config} (hk : Legal c k.active) {e : Name} (ht : t ∈ picks c k e) :
    t ∈ c.trans ∧ t.src ∈ k.active := by
  unfold picks at ht
  rw [List.mem_eraseDups, List.mem_filterMap] at ht
  obtain ⟨leaf, hl, ht⟩ := ht
  simp only [List.mem_filter, Bool.and_eq_true, List.contains_iff_mem] at hl
  obtain ⟨s, hs, ht⟩ := List.exists_of_findSome?_eq_some ht
  have hsrc : t.src = s := by have := List.find?_some ht; simp at this; exact this.1
  refine ⟨List.mem_of_find?_eq_some ht, hsrc ▸ ?_⟩
  rcases List.mem_cons.mp hs with rfl | hs
  · exact hl.2.1
  · exact legal_up w hk hl.2.1 hs

/-- [D] An effective target is a state at or below the target. -/
theorem targets_known (w : c.WellFormed) (hh : LegalHistory c h) (ht : Known c t.to) {r : Name}
    (hr : r ∈ effectiveTargets c h t) : Known c r ∧ (r = t.to ∨ Under c r t.to) := by
  unfold effectiveTargets at hr
  have self : ∀ {r}, r ∈ [t.to] → Known c r ∧ (r = t.to ∨ Under c r t.to) := by
    intro r hr; rw [List.mem_singleton.mp hr]; exact ⟨ht, .inl rfl⟩
  split at hr
  · split at hr
    · next i m hk =>
      split at hr
      · rw [List.mem_singleton.mp hr]
        obtain ⟨n, hn, he⟩ := known_iff.mp ht
        have := w.filled n hn
        have hk' : n.kind = .compound i m := by simpa [kindOf, ← he, node_of_mem w hn] using hk
        simp only [hk', he] at this
        have := (mem_children w).mp this
        exact ⟨known_of_parent this, .inr ((under_iff w this).mpr (.inl rfl))⟩
      · next q qs hq =>
        obtain ⟨a, ha, -, hm⟩ := recalled_legal hh hq
        rw [hm] at hr
        match m with
        | none => simp [remember, hk] at hr
        | some .deep =>
          simp only [remember_deep hk, List.mem_filter, Bool.and_eq_true, isDescendant_iff] at hr
          exact ⟨(under_known w hr.2.1).1, .inr hr.2.1⟩
        | some .shallow =>
          simp only [remember_shallow hk, List.mem_filter, beq_iff_eq] at hr
          exact ⟨known_of_parent hr.2, .inr ((under_iff w hr.2).mpr (.inl rfl))⟩
    · exact self hr
  · exact self hr

/-- [D] Every transition has an effective target. -/
theorem targets_ne (c : Chart) (h : List (Name × List Name)) (t : Trans) : effectiveTargets c h t ≠ [] := by
  unfold effectiveTargets; repeat' split
  all_goals simp

/-- [D] A transition's domain is an active compound with every target below it, or the root with a target the root. -/
theorem domain_spec (w : c.WellFormed) {k : Config} (hk : Legal c k.active) (hh : LegalHistory c k.history)
    (hs : t.src ∈ k.active) (ht : Known c t.to) :
    domain c k.history t ∈ k.active ∧ isCompound c (domain c k.history t) = true ∧
      ∀ r ∈ effectiveTargets c k.history t, Under c r (domain c k.history t) ∨ (r = c.root ∧ domain c k.history t = c.root) := by
  have hroot := ((legal_iff w _).mp hk).1
  simp only [domain]
  split
  · next hi =>
    simp only [Bool.and_eq_true, List.all_eq_true, isDescendant_iff] at hi
    exact ⟨hs, hi.1.2, fun r hr => .inl (hi.2 r hr)⟩
  · unfold lcca
    cases hf : (ancestors c t.src).find? (fun a => (isCompound c a || a == c.root) &&
        (effectiveTargets c k.history t).all (fun x => isDescendant c x a)) with
    | none =>
      simp only [Option.getD_none]
      refine ⟨hroot, w.rooted.2, fun r hr => ?_⟩
      by_cases hrr : r = c.root
      · exact .inr ⟨hrr, trivial⟩
      · exact .inl (under_root w (targets_known w hh ht hr).1 hrr)
    | some a =>
      have hp := List.find?_some hf
      simp only [Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq, List.all_eq_true, isDescendant_iff] at hp
      simp only [Option.getD_some]
      refine ⟨legal_up w hk hs (List.mem_of_find?_eq_some hf), ?_, fun r hr => .inl (hp.2 r hr)⟩
      rcases hp.1 with h | rfl
      · exact h
      · exact w.rooted.2

/-- [D] Two transitions taken together have domains apart from each other in the tree. -/
theorem domains_apart (w : c.WellFormed) {k : Config} (hk : Legal c k.active) {u : Trans}
    (ht : t.stay = false) (hu : u.stay = false) (hd : domain c k.history t ∈ k.active)
    (hc : isCompound c (domain c k.history t) = true) (hn : conflicts c k t u = false) :
    domain c k.history t ≠ domain c k.history u ∧ ¬ Under c (domain c k.history t) (domain c k.history u) := by
  obtain ⟨x, hx, hxa, -⟩ := (((legal_iff w _).mp hk).2 _ hd).2.2.1 hc
  have hxd : Under c x (domain c k.history t) := (under_iff w hx).mpr (.inl rfl)
  have no : ¬ Under c x (domain c k.history u) := fun h =>
    Bool.eq_false_iff.mp hn (conflicts_iff.mpr ⟨x, mem_exitSet.mpr ⟨ht, hxa, hxd⟩, mem_exitSet.mpr ⟨hu, hxa, h⟩⟩)
  exact ⟨fun e => no (e ▸ hxd), fun h => no (under_trans w hxd h)⟩

/-- [D] When the domain lies below a history target, what that history enters runs through the domain. -/
theorem history_through (w : c.WellFormed) (hh : LegalHistory c h) (ht : Known c t.to) (hd : Under c d t.to)
    (hr : ∀ r ∈ effectiveTargets c h t, Under c r d) :
    d ∈ entering c h t.history t.to ∧ ∀ x ∈ entering c h t.history t.to, Under c x d ∨ x = d ∨ Under c d x := by
  have irr := under_irrefl w
  have nself : ¬ Under c t.to d := fun h => irr _ (under_trans w h hd)
  have nchild : ∀ r, parentOf c r = some t.to → ¬ Under c r d := by
    intro r hp h
    rcases (under_iff w hp).mp h with e | h
    · exact irr _ (e ▸ hd)
    · exact nself h
  have hthru := hr
  unfold effectiveTargets at hr
  split at hr
  · next hth =>
    split at hr
    · next i m hk =>
      split at hr
      · obtain ⟨n, hn, he⟩ := known_iff.mp ht
        have hf := w.filled n hn
        have hk' : n.kind = .compound i m := by simpa [kindOf, ← he, node_of_mem w hn] using hk
        simp only [hk', he] at hf
        exact absurd (hr i (by simp)) (nchild i ((mem_children w).mp hf))
      · next q qs hq =>
        obtain ⟨a, ha, hta, hm⟩ := recalled_legal hh hq
        match m with
        | none => simp [remember, hk] at hm
        | some .shallow =>
          have hq' : q ∈ remember c a t.to := hm ▸ List.mem_cons_self
          simp only [remember_shallow hk, List.mem_filter, beq_iff_eq] at hq'
          exact absurd (hr q List.mem_cons_self) (nchild q hq'.2)
        | some .deep =>
          have he : ∀ x, x ∈ entering c h t.history t.to ↔ x = t.to ∨
              ∃ r ∈ q :: qs, x ∈ (r :: ancestors c r).takeWhile (fun b => b != t.to) := by
            intro x
            simp only [entering, entrySet, hk, hth, ite_true, hq, List.mem_cons, List.mem_flatMap]
          have hut : ∀ r ∈ q :: qs, Under c r t.to := by
            intro r hr'
            rw [hm] at hr'
            simp only [remember_deep hk, List.mem_filter, Bool.and_eq_true, isDescendant_iff] at hr'
            exact hr'.2.1
          refine ⟨(he d).mpr (.inr ⟨q, List.mem_cons_self, (mem_path w q d (hut q List.mem_cons_self)).mpr
            ⟨.inr (hr q List.mem_cons_self), hd⟩⟩), ?_⟩
          intro x hx
          rcases (he x).mp hx with rfl | ⟨r, hr', hx⟩
          · exact .inr (.inr hd)
          · have hrd := hr r hr'
            rcases ((mem_path w r x (hut r hr')).mp hx).1 with rfl | h
            · exact .inl hrd
            · rcases under_linear w h hrd with h | h | h
              · exact .inr (.inl h)
              · exact .inl h
              · exact .inr (.inr h)
    · exact absurd (hr t.to (by simp)) nself
  · exact absurd (hr t.to (by simp)) nself

/-! ## The history after the exits -/

/-- [D] Reading a history after one state's memory is set. -/
theorem lookup_setMemory (h : List (Name × List Name)) (s : Name) (m : List Name) (x : Name) :
    (setMemory h s m).lookup x = if x = s then some m else h.lookup x := by
  have no : ∀ {y z : Name}, y ≠ z → (y == z) = false := fun h => beq_eq_false_iff_ne.mpr h
  induction h with
  | nil =>
    by_cases hx : x = s
    · simp [setMemory, hx]
    · simp [setMemory, List.lookup_cons, hx, no hx]
  | cons p h ih =>
    obtain ⟨a, b⟩ := p
    unfold setMemory
    by_cases ha : a = s
    · subst ha
      by_cases hx : x = a
      · simp [hx]
      · simp [List.lookup_cons, hx, no hx]
    · rw [ite_eq_right (by simpa using ha)]
      by_cases hx : x = a
      · subst hx; simp [ha]
      · simp only [List.lookup_cons, no hx, ih]

/-- [D] After the exits a state remembers what it did, or what was active in it if it was left. -/
theorem historyAfter_spec (c : Chart) (k : Config) (exited : List Name) (x : Name) :
    (historyAfter c k exited).lookup x = k.history.lookup x ∨
      (x ∈ exited ∧ (historyAfter c k exited).lookup x = some (remember c k.active x)) := by
  unfold historyAfter
  generalize k.history = h
  induction exited generalizing h with
  | nil => exact .inl rfl
  | cons s l ih =>
    rw [List.foldl_cons]
    rcases ih (if keepsHistory c s then setMemory h s (remember c k.active s) else h) with he | ⟨hx, he⟩
    · rw [he]
      split
      · rw [lookup_setMemory]
        split
        · next hxs => subst hxs; exact .inr ⟨List.mem_cons_self, rfl⟩
        · exact .inl rfl
      · exact .inl rfl
    · exact .inr ⟨List.mem_cons_of_mem s hx, he⟩

/-! ## The configuration stays legal -/

/-- [D] What a microstep leaves is what its transitions leave. -/
theorem mem_exitedBy (w : c.WellFormed) {k : Config} (hk : Legal c k.active) {ts : List Trans} {x : Name} :
    x ∈ exitedBy c k ts ↔ ∃ t ∈ ts, x ∈ exitSet c k t := by
  simp only [exitedBy, List.mem_reverse, List.mem_filter, List.contains_iff_mem, List.mem_flatMap]
  refine ⟨fun h => h.2, fun h => ⟨?_, h⟩⟩
  obtain ⟨t, -, h⟩ := h
  exact mem_documentOrder w (((legal_iff w _).mp hk).2 x (mem_exitSet.mp h).2.1).1

/-- [S] Taking picked transitions that leave no state twice keeps the configuration and its history legal. -/
theorem take_legal (w : c.WellFormed) {k : Config} (hk : Legal c k.active) (hh : LegalHistory c k.history)
    (ts : List Trans) (hts : ∀ t ∈ ts, t ∈ c.trans ∧ t.src ∈ k.active)
    (hap : ∀ t ∈ ts, ∀ u ∈ ts, t ≠ u → conflicts c k t u = false) :
    Legal c (take c k ts).cfg.active ∧ LegalHistory c (take c k ts).cfg.history := by
  have hl := (legal_iff w _).mp hk
  let ex := exitedBy c k ts
  let hist := historyAfter c k ex
  let still := k.active.filter (fun s => !ex.contains s)
  let dom := fun t => domain c k.history t
  have hst : ∀ x, x ∈ still ↔ x ∈ k.active ∧ x ∉ ex := by simp [still]
  have hex : ∀ x, x ∈ ex ↔ ∃ t ∈ ts, x ∈ exitSet c k t := fun x => mem_exitedBy w hk
  have hknown : ∀ t ∈ ts, Known c t.to := by
    intro t ht
    exact known_iff.mpr (by simpa using w.targets t (hts t ht).1)
  have hdom : ∀ t ∈ ts, _ := fun t ht => domain_spec (t := t) w hk hh (hts t ht).2 (hknown t ht)
  have hsep : ∀ t u, (t ∈ ts ∧ t.stay = false) → (u ∈ ts ∧ u.stay = false) → t ≠ u → dom t ≠ dom u ∧ ¬ Under c (dom t) (dom u) := by
    intro t u ht hu hne
    exact domains_apart w hk ht.2 hu.2 (hdom t ht.1).1 (hdom t ht.1).2.1 (hap t ht.1 u hu.1 hne)
  have hhist : LegalHistory c hist := by
    intro s m hm
    rcases historyAfter_spec c k ex s with h | ⟨hs, h⟩
    · exact hh s m (h ▸ hm)
    · obtain ⟨t, -, hx⟩ := (hex s).mp hs
      refine ⟨k.active, hk, (mem_exitSet.mp hx).2.1, ?_⟩
      have := h.symm.trans hm
      exact (Option.some.inj this).symm
  have hkept : ∀ t, (t ∈ ts ∧ t.stay = false) → ∀ x, x = dom t ∨ Under c (dom t) x → x ∈ still := by
    intro t ht x hx
    rw [hst]
    refine ⟨?_, fun h => ?_⟩
    · rcases hx with rfl | hx
      · exact (hdom t ht.1).1
      · exact legal_up w hk (hdom t ht.1).1 hx
    · obtain ⟨u, hu, hxu⟩ := (hex x).mp h
      obtain ⟨hus, -, hxu⟩ := mem_exitSet.mp hxu
      have : Under c (dom t) (dom u) := by
        rcases hx with rfl | hx
        · exact hxu
        · exact under_trans w hx hxu
      by_cases htu : t = u
      · subst htu; exact under_irrefl w _ this
      · exact (hsep t u ht ⟨hu, hus⟩ htu).2 this
  have hscope : ∀ t, (t ∈ ts ∧ t.stay = false) → Scope c hist still (dom t) t := by
    intro t ht
    have hd := hdom t ht.1
    refine ⟨hknown t ht.1, hd.2.1, hkept t ht, ?_, ?_⟩
    · intro x hx hxs
      have := (hst x).mp hxs
      exact this.2 ((hex x).mpr ⟨t, ht.1, mem_exitSet.mpr ⟨ht.2, this.1, hx⟩⟩)
    · obtain ⟨r, hr⟩ := List.exists_mem_of_ne_nil _ (targets_ne c k.history t)
      have hrt := (targets_known w hh (hknown t ht.1) hr).2
      have place : Under c t.to (dom t) ∨ t.to = dom t ∨ Under c (dom t) t.to := by
        rcases hd.2.2 r hr with h | ⟨h, h'⟩
        · rcases hrt with rfl | hrt
          · exact .inl h
          · rcases under_linear w hrt h with h | h | h
            · exact .inr (.inl h)
            · exact .inl h
            · exact .inr (.inr h)
        · rcases hrt with rfl | hrt
          · exact .inr (.inl (h.trans h'.symm))
          · exact absurd (h ▸ hrt) (not_under w.rooted.1)
      refine place.imp id (Or.imp id fun hdt => ⟨hdt, ?_⟩)
      have same : recalled hist t.to = recalled k.history t.to := by
        unfold recalled
        rcases historyAfter_spec c k ex t.to with h | ⟨h, -⟩
        · rw [h]
        · exact absurd h ((hst _).mp (hkept t ht _ (.inr hdt))).2
      refine history_through w hhist (hknown t ht.1) hdt ?_
      have : effectiveTargets c hist t = effectiveTargets c k.history t := by unfold effectiveTargets; rw [same]
      rw [this]
      intro r hr
      rcases hd.2.2 r hr with h | ⟨-, h⟩
      · exact h
      · exact absurd ((show dom t = c.root from h) ▸ hdt) (not_under w.rooted.1)
  have henter : ∀ x, x ∈ enterAll c k hist still ts ↔ ∃ t, (t ∈ ts ∧ t.stay = false) ∧ Enters c hist still (dom t) t x := by
    have key : ∀ (l pre : List Trans) (acc : List Name), (∀ t ∈ pre ++ l, t ∈ ts) →
        (∀ x, x ∈ acc ↔ ∃ t, (t ∈ pre ∧ t.stay = false) ∧ Enters c hist still (dom t) t x) →
        ∀ x, x ∈ l.foldl (fun enter t => if t.stay then enter else enterFor c hist still (domain c k.history t) enter t) acc ↔
          ∃ t, (t ∈ pre ++ l ∧ t.stay = false) ∧ Enters c hist still (dom t) t x := by
      intro l
      induction l with
      | nil => intro pre acc _ h x; simpa using h x
      | cons t l ih =>
        intro pre acc hin h x
        rw [List.foldl_cons]
        have hin' : ∀ u ∈ (pre ++ [t]) ++ l, u ∈ ts := by simpa using hin
        have := ih (pre ++ [t]) (if t.stay then acc else enterFor c hist still (domain c k.history t) acc t) hin' ?_ x
        · simpa using this
        · intro y
          cases hs : t.stay with
          | true =>
            simp only [ite_true, h y]
            refine exists_congr fun u => and_congr_left fun _ => ?_
            constructor
            · rintro ⟨a, b⟩; exact ⟨List.mem_append_left _ a, b⟩
            · rintro ⟨a, b⟩
              refine ⟨(List.mem_append.mp a).resolve_right fun e => ?_, b⟩
              rw [List.mem_singleton.mp e, hs] at b; cases b
          | false =>
            have htts : t ∈ ts := hin t (by simp)
            simp only [Bool.false_eq_true, ite_false]
            rw [mem_enterFor w hhist (hscope t ⟨htts, hs⟩) acc ?_ y, h y]
            · constructor
              · rintro (⟨u, hu, hy⟩ | hy)
                · exact ⟨u, ⟨List.mem_append_left _ hu.1, hu.2⟩, hy⟩
                · exact ⟨t, ⟨by simp, hs⟩, hy⟩
              · rintro ⟨u, ⟨hu, hus⟩, hy⟩
                rcases List.mem_append.mp hu with hu | hu
                · exact .inl ⟨u, ⟨hu, hus⟩, hy⟩
                · rw [List.mem_singleton.mp hu] at hy; exact .inr hy
            · intro z hz
              obtain ⟨u, ⟨hu, hus⟩, hz⟩ := (h z).mp hz
              have huts : u ∈ ts := hin u (List.mem_append_left _ hu)
              by_cases hut : u = t
              · subst hut
                exact .inl fun y hy => (h y).mpr ⟨u, ⟨hu, hus⟩, hy⟩
              · have h1 := hsep t u ⟨htts, hs⟩ ⟨huts, hus⟩ (Ne.symm hut)
                have h2 := hsep u t ⟨huts, hus⟩ ⟨htts, hs⟩ hut
                exact .inr ⟨dom u, h1.1, h2.2, h1.2, ((enters_fills w hhist (hscope u ⟨huts, hus⟩)).1 z hz).2⟩
    intro x
    exact key ts [] [] (by simp) (by simp) x
  refine ⟨?_, hhist⟩
  rw [legal_iff w]
  have hf := fun t ht => enters_fills w hhist (hscope t ht)
  refine splice w (fun t => t ∈ ts ∧ t.stay = false) dom (fun t => Enters c hist still (dom t) t) (· ∈ k.active) _ hl.1 hl.2
    (fun x y hx hy => legal_up w hk hx hy) (fun t ht => ⟨(hdom t ht.1).1, (hdom t ht.1).2.1⟩) hsep
    (fun t x ht hx => (hf t ht).1 x hx) (fun t x p ht hx hd hp => (hf t ht).2.1 x p hx hd hp)
    (fun t x ht hx hd => (hf t ht).2.2.1 x hx hd) (fun t ht => (hf t ht).2.2.2) ?_
  intro x
  show x ∈ still ++ (documentOrder c).filter (fun s => (enterAll c k hist still ts).contains s && !still.contains s) ↔ _
  have hs : x ∈ still ↔ x ∈ k.active ∧ ∀ t, (t ∈ ts ∧ t.stay = false) → ¬ Under c x (dom t) := by
    rw [hst, hex]
    refine and_congr_right fun hx => ⟨fun h t ht hd => h ⟨t, ht.1, mem_exitSet.mpr ⟨ht.2, hx, hd⟩⟩, ?_⟩
    rintro h ⟨t, ht, hxt⟩
    have := mem_exitSet.mp hxt
    exact h t ⟨ht, this.1⟩ this.2.2
  rw [← hs, ← henter]
  simp only [List.mem_append, List.mem_filter, Bool.and_eq_true, List.contains_iff_mem, Bool.not_eq_true', ← Bool.not_eq_true]
  constructor
  · rintro (h | h)
    · exact .inl h
    · exact .inr h.2.1
  · rintro (h | h)
    · exact .inl h
    · by_cases hxs : x ∈ still
      · exact .inl hxs
      · obtain ⟨t, ht, hx⟩ := (henter x).mp h
        exact .inr ⟨mem_documentOrder w ((hf t ht).1 x hx).1, h, hxs⟩

/-- [D] A microstep takes the transitions chosen. -/
theorem micro_some {k : Config} {e : Name} {m : Micro} (hm : micro c k e = some m) : m = take c k (chosen c k e) := by
  unfold micro at hm
  split at hm
  · cases hm
  · next t ts h => rw [h]; exact (Option.some.inj hm).symm

/--
  [S] One microstep of a legal configuration is legal, and what it remembers is again what a legal configuration left.
  `hh` is needed: `micro_legal_needs_history` below is a legal configuration whose made-up history breaks it.
-/
theorem micro_legal (c : Chart) (h : c.WellFormed) (k : Config) (e : Name) (hk : Legal c k.active)
    (hh : LegalHistory c k.history) :
    ∀ k', microstep c k e = some k' → Legal c k'.active ∧ LegalHistory c k'.history := by
  intro k' hk'
  simp only [microstep, Option.map_eq_some_iff] at hk'
  obtain ⟨m, hm, rfl⟩ := hk'
  rw [micro_some hm]
  have hs := chosen_spec c k e
  exact take_legal h hk hh _ (fun t ht => mem_picks h hk (hs.1 t ht)) hs.2

/-- [D] The chart with only the transitions whose guard holds, which is how a reading of the guards enters one microstep. -/
def Chart.guarded (c : Chart) (holds : Trans → Bool) : Chart := { c with trans := c.trans.filter holds }

/-- [D] Guards do not change the tree. -/
theorem ancestors_guarded (c : Chart) (holds : Trans → Bool) (s : Name) : ancestors (c.guarded holds) s = ancestors c s := by
  have ha : ∀ n s, above (c.guarded holds) n s = above c n s := by
    intro n
    induction n with
    | zero => intro s; rfl
    | succ n ih =>
      intro s
      have hp : parentOf (c.guarded holds) s = parentOf c s := rfl
      simp only [above, hp, ih]
  exact ha _ s

/-- [D] Guards do not change what is remembered. -/
theorem remember_guarded (c : Chart) (holds : Trans → Bool) : remember (c.guarded holds) = remember c := by
  have hd : isDescendant (c.guarded holds) = isDescendant c := by
    funext s d; simp only [isDescendant, ancestors_guarded]
  funext a s
  unfold remember
  rw [hd]
  rfl

/-- [S] `micro_legal` under any reading of the guards, so guards that read the node's data cannot break legality. -/
theorem micro_legal_guarded (c : Chart) (h : c.WellFormed) (holds : Trans → Bool) (k : Config) (e : Name)
    (hk : Legal c k.active) (hh : LegalHistory c k.history) :
    ∀ k', microstep (c.guarded holds) k e = some k' → Legal c k'.active ∧ LegalHistory c k'.history := by
  have hist : ∀ m, LegalHistory (c.guarded holds) m ↔ LegalHistory c m := by
    intro m; unfold LegalHistory; rw [remember_guarded]; rfl
  have w : (c.guarded holds).WellFormed := by
    refine ⟨h.distinct, h.rooted, fun n hn => ?_, h.housed, h.filled, fun t ht => h.targets t (List.mem_filter.mp ht).1⟩
    rw [ancestors_guarded]; exact h.reaches n hn
  intro k' hk'
  have := micro_legal (c.guarded holds) w k e hk ((hist _).mpr hh) k' hk'
  exact ⟨this.1, (hist _).mp this.2⟩

/-- [S] The done events that follow keep it legal too, wherever the machine stops. -/
theorem settle_legal (c : Chart) (h : c.WellFormed) : ∀ (n : Nat) (k : Config) (queue : List Name) (traces : List Trace),
    Legal c k.active → LegalHistory c k.history →
      ∀ k' tr, settle c n k queue traces = .moved k' tr → Legal c k'.active ∧ LegalHistory c k'.history := by
  intro n
  induction n with
  | zero =>
    intro k q traces hk hh k' tr hm
    cases q with
    | nil => simp only [settle, Macro.moved.injEq] at hm; exact hm.1 ▸ ⟨hk, hh⟩
    | cons s q => simp [settle] at hm
  | succ n ih =>
    intro k q traces hk hh k' tr hm
    cases q with
    | nil => simp only [settle, Macro.moved.injEq] at hm; exact hm.1 ▸ ⟨hk, hh⟩
    | cons s q =>
      simp only [settle] at hm
      split at hm
      · exact ih _ _ _ hk hh _ _ hm
      · next m hmm =>
        have := micro_legal c h k ("done." ++ s) hk hh m.cfg (by simp [microstep, hmm])
        exact ih _ _ _ this.1 this.2 _ _ hm

/-- [S] One admitted event, run to completion or refused, leaves a legal configuration. -/
theorem macrostep_legal (c : Chart) (h : c.WellFormed) (k : Config) (e : Name) (hk : Legal c k.active)
    (hh : LegalHistory c k.history) : Legal c (macrostep c k e).active ∧ LegalHistory c (macrostep c k e).history := by
  unfold macrostep
  split
  · next k' tr hm =>
    unfold runToEnd at hm
    split at hm
    · cases hm
    · next m hmm =>
      have := micro_legal c h k e hk hh m.cfg (by simp [microstep, hmm])
      exact settle_legal c h _ _ _ _ this.1 this.2 _ _ hm
  · exact ⟨hk, hh⟩

/-- [S] Every configuration a node can reach is legal: any events, in any order, from the start. -/
theorem replay_legal (c : Chart) (h : c.WellFormed) (es : List Name) :
    Legal c (replay c es).active ∧ LegalHistory c (replay c es).history := by
  have : ∀ (es : List Name) (k : Config), Legal c k.active → LegalHistory c k.history →
      Legal c (replayFrom c k es).active ∧ LegalHistory c (replayFrom c k es).history := by
    intro es
    induction es with
    | nil => exact fun k hk hh => ⟨hk, hh⟩
    | cons e es ih => exact fun k hk hh => ih _ (macrostep_legal c h k e hk hh).1 (macrostep_legal c h k e hk hh).2
  exact this es _ (init_legal c h) (legalHistory_nil c)

/-! ## Replay and done -/

/-- [S] A checkpoint after any prefix is sound: replaying the rest from it is replaying the whole. -/
theorem replay_prefix (c : Chart) (t u : List Name) : replay c (t ++ u) = replayFrom c (replay c t) u :=
  List.foldl_append

/-- [D] What `isDone` answers yes to is done. -/
theorem isDone_sound (c : Chart) (a : List Name) : ∀ (n : Nat) (s : Name), isDone c a n s = true → AllRegionsFinal c a s := by
  intro n
  induction n with
  | zero => simp [isDone]
  | succ n ih =>
    intro s h
    unfold isDone at h
    split at h
    · next i m hk =>
      simp only [List.any_eq_true, Bool.and_eq_true, List.contains_iff_mem, beq_iff_eq] at h
      obtain ⟨r, hr, ha, hf⟩ := h
      exact .compound s r (compound_iff.mpr ⟨i, m, hk⟩) hr ha hf
    · next hk => exact .parallel s hk fun r hr => ih r (List.all_eq_true.mp h r hr)
    · cases h

/-- [D] The parallels raised above a finished region are done. -/
theorem doneAbove_sound (c : Chart) (a : List Name) (s : Name) : ∀ (n : Nat) (p : Option Name), s ∈ doneAbove c a n p → AllRegionsFinal c a s := by
  intro n
  induction n with
  | zero => simp [doneAbove]
  | succ n ih =>
    intro p h
    cases p with
    | none => simp [doneAbove] at h
    | some p =>
      simp only [doneAbove] at h
      split at h
      · next hp =>
        rcases List.mem_cons.mp h with rfl | h
        · exact isDone_sound c a _ _ (Bool.and_eq_true_iff.mp hp).2
        · exact ih _ h
      · simp at h

/-- [D] A state that is done stays done while more states are entered. -/
theorem AllRegionsFinal.mono {c : Chart} {a b : List Name} (hab : ∀ x ∈ a, x ∈ b) {s : Name} (h : AllRegionsFinal c a s) : AllRegionsFinal c b s := by
  induction h with
  | compound s r hc hr ha hf => exact .compound s r hc hr (hab r ha) hf
  | parallel s hk _ ih => exact .parallel s hk ih

/-- [D] One entered state raises done events only for states that are done. -/
theorem raise_sound (c : Chart) (a done : List Name) (r : Name) (hr : r ∈ a)
    (h : ∀ s ∈ done, AllRegionsFinal c a s) : ∀ s ∈ raise c a done r, AllRegionsFinal c a s := by
  unfold raise
  split
  · next p hf hp =>
    split
    · next hc =>
      have fold : ∀ (qs acc : List Name), (∀ s ∈ qs, AllRegionsFinal c a s) → (∀ s ∈ acc, AllRegionsFinal c a s) →
          ∀ s ∈ qs.foldl (fun done q => if done.contains q then done else done ++ [q]) acc, AllRegionsFinal c a s := by
        intro qs
        induction qs with
        | nil => exact fun _ _ h => h
        | cons q qs ih =>
          intro acc hq ha
          refine ih _ (fun s hs => hq s (List.mem_cons_of_mem q hs)) ?_
          dsimp only
          split
          · exact ha
          · intro s hs
            rcases List.mem_append.mp hs with hs | hs
            · exact ha s hs
            · exact hq s (by simp [List.mem_singleton.mp hs])
      refine fold _ _ (fun s hs => doneAbove_sound c a s _ _ hs) ?_
      intro s hs
      rcases List.mem_append.mp hs with hs | hs
      · exact h s hs
      · rw [List.mem_singleton.mp hs]
        exact .compound p r hc (child_of_parent hp) hr hf
    · exact h
  · exact h

/-- [D] Every done event raised is for a state that is done once all are entered. -/
theorem raiseAll_sound (c : Chart) : ∀ (entered a done : List Name), (∀ s ∈ done, AllRegionsFinal c a s) →
    ∀ s ∈ raiseAll c a entered done, AllRegionsFinal c (a ++ entered) s := by
  intro entered
  induction entered with
  | nil => intro a done h s hs; simpa using h s hs
  | cons r l ih =>
    intro a done h s hs
    have up : ∀ s ∈ done, AllRegionsFinal c (a ++ [r]) s := fun s hs => (h s hs).mono fun x hx => List.mem_append_left _ hx
    simpa using ih (a ++ [r]) _ (raise_sound c _ done r (by simp) up) s hs

/-- [S] A done event is raised for a state only when every region of it is final after the microstep that raises it.
    It holds of every chart, well formed or not. -/
theorem done_when_final (c : Chart) (k : Config) (e s : Name) :
    ∀ k', microstep c k e = some k' → s ∈ doneRaised c k e → AllRegionsFinal c k'.active s := by
  intro k' hk' hs
  simp only [microstep, Option.map_eq_some_iff] at hk'
  obtain ⟨m, hm, rfl⟩ := hk'
  simp only [doneRaised, hm] at hs
  rw [micro_some hm] at hs ⊢
  exact raiseAll_sound c _ _ [] (by simp) s hs

/-! ## What the design's statements need -/

/-- [D] A box whose shallow history is made up to hold both of its states. -/
private def twoAtOnce : Chart where
  root := "root"
  states := [⟨"root", none, .compound "away" none⟩, ⟨"box", some "root", .compound "one" (some .shallow)⟩,
    ⟨"one", some "box", .atomic⟩, ⟨"two", some "box", .atomic⟩, ⟨"away", some "root", .atomic⟩]
  trans := [{ src := "away", on := "back", to := "box", history := true }]

/-- [S] Legality of the active states alone is not kept by a microstep: a history no run writes enters two children of
    one compound. So `micro_legal` asks for a legal history as well, which every reachable configuration has. -/
theorem micro_legal_needs_history : ∃ (c : Chart) (k k' : Config) (e : Name),
    c.WellFormed ∧ Legal c k.active ∧ microstep c k e = some k' ∧ ¬ Legal c k'.active :=
  ⟨twoAtOnce, ⟨["root", "away"], [("box", ["one", "two"])]⟩,
    ⟨["root", "box", "one", "two"], [("box", ["one", "two"])]⟩, "back", by decide +kernel⟩

/-- [D] A box that starts finished: `stay` leaves it be and `again` leaves and enters it. -/
private def finished : Chart where
  root := "root"
  states := [⟨"root", none, .compound "box" none⟩, ⟨"box", some "root", .compound "end" none⟩, ⟨"end", some "box", .final⟩]
  trans := [{ src := "box", on := "stay", to := "box", stay := true }, { src := "box", on := "again", to := "box" }]

/-- [S] The done events cannot be read off the configurations before and after: two events take one configuration to
    the same one, and only the second raises `done.box`. So `doneRaised` reads the event and not the result. -/
theorem done_needs_event : ∃ (c : Chart) (k k' : Config) (e f : Name),
    c.WellFormed ∧ Legal c k.active ∧ microstep c k e = some k' ∧ microstep c k f = some k' ∧ doneRaised c k e ≠ doneRaised c k f :=
  ⟨finished, initialConfig finished, initialConfig finished, "stay", "again", by decide +kernel⟩

end Graph.Statechart
