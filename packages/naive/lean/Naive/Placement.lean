/-
T8 Placement (the theorems view). A record type's owner is the lowest common ancestor of the
elements that write it. An element is named by its path from the root:
[venture, function, process group, process, ...]. Ancestor = path prefix.
No Mathlib: core Lean only.
-/
set_option linter.unusedSectionVars false
namespace RecordPlacement

variable {α : Type} [DecidableEq α]

/-- `Pre p q`: p is an ancestor of (or equal to) q. -/
def Pre (p q : List α) : Prop := ∃ t, p ++ t = q

theorem pre_refl (p : List α) : Pre p p := ⟨[], by simp⟩

theorem pre_nil (q : List α) : Pre [] q := ⟨q, rfl⟩

theorem pre_trans {a b c : List α} : Pre a b → Pre b c → Pre a c := by
  rintro ⟨s, rfl⟩ ⟨t, rfl⟩; exact ⟨s ++ t, by simp⟩

theorem pre_cons {x : α} {a b : List α} : Pre (x :: a) (x :: b) ↔ Pre a b := by
  constructor
  · rintro ⟨t, h⟩; exact ⟨t, by simpa using h⟩
  · rintro ⟨t, h⟩; exact ⟨t, by simp [h]⟩

theorem pre_cons_inv {x : α} {a q : List α} (h : Pre (x :: a) q) :
    ∃ r, q = x :: r ∧ Pre a r := by
  obtain ⟨t, rfl⟩ := h; exact ⟨a ++ t, rfl, t, rfl⟩

theorem pre_length {a b : List α} : Pre a b → a.length ≤ b.length := by
  rintro ⟨t, rfl⟩; simp

theorem pre_antisymm {a b : List α} (h1 : Pre a b) (h2 : Pre b a) : a = b := by
  obtain ⟨s, rfl⟩ := h1
  have hl := pre_length h2
  simp at hl
  have : s = [] := List.eq_nil_of_length_eq_zero (by omega)
  simp [this]

/-- Longest common prefix of two paths. -/
def lcp2 : List α → List α → List α
  | a :: as, b :: bs => if a = b then a :: lcp2 as bs else []
  | _, _ => []

theorem lcp2_left : ∀ (a b : List α), Pre (lcp2 a b) a
  | [], _ => pre_nil _
  | _ :: _, [] => pre_nil _
  | x :: as, y :: bs => by
    unfold lcp2; split
    · exact pre_cons.mpr (lcp2_left as bs)
    · exact pre_nil _

theorem lcp2_right : ∀ (a b : List α), Pre (lcp2 a b) b
  | [], _ => pre_nil _
  | _ :: _, [] => pre_nil _
  | x :: as, y :: bs => by
    unfold lcp2; split
    · next h => subst h; exact pre_cons.mpr (lcp2_right as bs)
    · exact pre_nil _

theorem lcp2_greatest : ∀ (q a b : List α), Pre q a → Pre q b → Pre q (lcp2 a b)
  | [], _, _, _, _ => pre_nil _
  | x :: q, a, b, ha, hb => by
    obtain ⟨a', rfl, ha'⟩ := pre_cons_inv ha
    obtain ⟨b', rfl, hb'⟩ := pre_cons_inv hb
    simp only [lcp2, ite_true]
    exact pre_cons.mpr (lcp2_greatest q a' b' ha' hb')

/-- Owner of a writer set: none when nothing writes the type. -/
def owner : List (List α) → Option (List α)
  | [] => none
  | p :: ps => some (ps.foldl lcp2 p)

theorem fold_below : ∀ (ps : List (List α)) (p : List α),
    Pre (ps.foldl lcp2 p) p ∧ ∀ x ∈ ps, Pre (ps.foldl lcp2 p) x
  | [], p => ⟨pre_refl p, by simp⟩
  | y :: ys, p => by
    have ⟨h1, h2⟩ := fold_below ys (lcp2 p y)
    refine ⟨pre_trans h1 (lcp2_left p y), ?_⟩
    intro x hx
    simp at hx
    rcases hx with rfl | hx
    · exact pre_trans h1 (lcp2_right p x)
    · exact h2 x hx

theorem fold_greatest : ∀ (ps : List (List α)) (p q : List α),
    Pre q p → (∀ x ∈ ps, Pre q x) → Pre q (ps.foldl lcp2 p)
  | [], _, _, hp, _ => hp
  | y :: ys, p, q, hp, hs => by
    simp only [List.foldl]
    exact fold_greatest ys _ q (lcp2_greatest q p y hp (hs y (by simp)))
      (fun x hx => hs x (by simp [hx]))

/-- Sandbox: every writer lies inside the owner's subtree. -/
theorem owner_contains {ws : List (List α)} {o : List α} (h : owner ws = some o) :
    ∀ w ∈ ws, Pre o w := by
  cases ws with
  | nil => simp [owner] at h
  | cons p ps =>
    simp [owner] at h; subst h
    intro w hw; simp at hw
    rcases hw with rfl | hw
    · exact (fold_below ps w).1
    · exact (fold_below ps p).2 w hw

/-- Lowest: any element containing every writer contains the owner. -/
theorem owner_lowest {ws : List (List α)} {o q : List α} (h : owner ws = some o)
    (hq : ∀ w ∈ ws, Pre q w) : Pre q o := by
  cases ws with
  | nil => simp [owner] at h
  | cons p ps =>
    simp [owner] at h; subst h
    exact fold_greatest ps p q (hq p (by simp)) (fun x hx => hq x (by simp [hx]))

/-- Unique: the owner is determined by the writer set alone, so any order of
    the writers, or any other construction with the two properties, agrees. -/
theorem owner_unique {ws : List (List α)} {o o' : List α} (h : owner ws = some o)
    (c : ∀ w ∈ ws, Pre o' w) (l : ∀ q, (∀ w ∈ ws, Pre q w) → Pre q o') : o = o' :=
  pre_antisymm (l o (owner_contains h)) (owner_lowest h c)

/-- No writer, no owner: a type nothing writes cannot be placed. -/
theorem no_writer_no_owner : owner ([] : List (List α)) = none := rfl

/-- Function owner: when every writer sits under function f, the owner is
    inside f's subtree (the type belongs to f). -/
theorem owned_by_function {ws : List (List α)} {o : List α} (v f : α)
    (h : owner ws = some o) (hf : ∀ w ∈ ws, Pre [v, f] w) : Pre [v, f] o :=
  owner_lowest h hf

/-- Venture owner: when two writers sit under different functions, the owner
    is not inside any function's subtree (it is the venture, or above). -/
theorem venture_when_two_functions {ws : List (List α)} {o : List α} (v f g : α)
    (hfg : f ≠ g) (h : owner ws = some o) (w1 w2 : List α) (h1 : w1 ∈ ws) (h2 : w2 ∈ ws)
    (p1 : Pre [v, f] w1) (p2 : Pre [v, g] w2) : ∀ k, ¬ Pre [v, k] o := by
  intro k hk
  have a1 := pre_trans hk (owner_contains h w1 h1)
  have a2 := pre_trans hk (owner_contains h w2 h2)
  obtain ⟨t1, e1⟩ := a1; obtain ⟨s1, rfl⟩ := p1
  obtain ⟨t2, e2⟩ := a2; obtain ⟨s2, rfl⟩ := p2
  simp at e1 e2
  exact hfg (e1.1.symm.trans e2.1)

/-- Split: if a discriminator sends every instance to writers of one function
    fOf d, each subtype (the writers of one value d) is owned inside fOf d. -/
theorem split {β : Type} [DecidableEq β] (ws : List (β × List α)) (fOf : β → α) (v : α)
    (hd : ∀ x ∈ ws, Pre [v, fOf x.1] x.2) (d : β) (o : List α)
    (h : owner ((ws.filter (fun x => decide (x.1 = d))).map Prod.snd) = some o)
    : Pre [v, fOf d] o := by
  apply owner_lowest h
  intro w hw
  rw [List.mem_map] at hw
  obtain ⟨x, hx, rfl⟩ := hw
  rw [List.mem_filter] at hx
  have he : x.1 = d := of_decide_eq_true hx.2
  have := hd x hx.1
  rw [he] at this
  exact this

/-- Monotone: adding writers keeps the owner or moves it up, never sideways. -/
theorem owner_monotone {ws ws' : List (List α)} {o o' : List α}
    (h : owner ws = some o) (h' : owner ws' = some o')
    (sub : ∀ w ∈ ws, w ∈ ws') : Pre o' o :=
  owner_lowest h (fun w hw => owner_contains h' w (sub w hw))

/-- The lift: an owner is never below the process group, the third element of
    a path [venture, function, process group, ...]. -/
def lifted (ws : List (List α)) : Option (List α) := (owner ws).map (List.take 3)

theorem take_pre (n : Nat) (p : List α) : Pre (p.take n) p :=
  ⟨p.drop n, List.take_append_drop n p⟩

/-- The lifted owner still contains every writer. -/
theorem lifted_contains {ws : List (List α)} {o : List α} (h : lifted ws = some o) :
    ∀ w ∈ ws, Pre o w := by
  unfold lifted at h
  cases ho : owner ws with
  | none => simp [ho] at h
  | some o₀ =>
    simp [ho] at h; subst h
    intro w hw
    exact pre_trans (take_pre 3 o₀) (owner_contains ho w hw)

/-- The lifted owner is at the process group or above. -/
theorem lifted_level {ws : List (List α)} {o : List α} (h : lifted ws = some o) :
    o.length ≤ 3 := by
  unfold lifted at h
  cases ho : owner ws with
  | none => simp [ho] at h
  | some o₀ =>
    simp [ho] at h; subst h
    simp [List.length_take]; omega

/-- The lift changes nothing when the owner is already at the process group or above. -/
theorem lifted_same {ws : List (List α)} {o : List α} (h : owner ws = some o)
    (hl : o.length ≤ 3) : lifted ws = some o := by
  simp [lifted, h, List.take_of_length_le hl]

/-- A record type has a lifted owner exactly when it has a writer. -/
theorem lifted_some_iff (ws : List (List α)) : (lifted ws).isSome ↔ ws ≠ [] := by
  cases ws <;> simp [lifted, owner]

end RecordPlacement
