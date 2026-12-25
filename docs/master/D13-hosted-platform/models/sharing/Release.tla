---- MODULE Release ----
\* What the released figures give away (D13, reports across businesses). Five businesses may contribute one reading each
\* for a period: two in sector X, two in sector Y and one in sector Z. A release publishes figures over groups of them.
\* The reader keeps every figure ever released and can set any of them against any others, so a group that differs from
\* a union of released groups by fewer than Min businesses gives away the difference.
EXTENDS Naturals, FiniteSets
CONSTANTS Minimum,  \* a figure over fewer than Min businesses is held back
          OnceOnly, \* a period's figure is released once and never worked out again
          Pairs,    \* a figure that differs from one released figure by fewer than Min businesses is held back
          Unions    \* the same, against every union of released figures
Min == 2
Shops == {1, 2, 3, 4, 5}
SectorOf == [s \in Shops |-> IF s \in {1, 2} THEN "X" ELSE IF s \in {3, 4} THEN "Y" ELSE "Z"]
Cells == {"all", "X", "Y", "Z"}
VARIABLES sharing, withdrawn, released
vars == <<sharing, withdrawn, released>>
Init == sharing = {} /\ withdrawn = {} /\ released = {}
In(cell) == {s \in sharing : cell = "all" \/ SectorOf[s] = cell}
Gap(a, b) == Cardinality(a \ b)
Close(a, b) == b # {} /\ (Gap(a, b) \in 1..(Min - 1) \/ Gap(b, a) \in 1..(Min - 1))
Groups(rel) == {r.group : r \in rel}
SafePairs(rel) == \A a, b \in Groups(rel) : ~Close(a, b)
SafeUnions(rel) == \A a \in Groups(rel) : \A R \in SUBSET Groups(rel) : ~Close(a, UNION R)
Join(s) == s \notin sharing \cup withdrawn /\ sharing' = sharing \cup {s} /\ UNCHANGED <<withdrawn, released>>
Withdraw(s) == s \in sharing /\ sharing' = sharing \ {s} /\ withdrawn' = withdrawn \cup {s} /\ UNCHANGED released
Release(cell) ==
  LET g == In(cell)
      next == {r \in released : r.cell # cell} \cup {[cell |-> cell, group |-> g]}
  IN /\ g # {} /\ (Minimum => Cardinality(g) >= Min)
     /\ (OnceOnly => \A r \in released : r.cell # cell)
     /\ (Pairs => SafePairs(next)) /\ (Unions => SafeUnions(next))
     /\ released' = released \cup {[cell |-> cell, group |-> g]} /\ UNCHANGED <<sharing, withdrawn>>
Done == UNCHANGED vars
Next == (\E s \in Shops : Join(s) \/ Withdraw(s)) \/ (\E c \in Cells : Release(c)) \/ Done
Spec == Init /\ [][Next]_vars
\* No released figure is over fewer than Min businesses.
NoSmallGroup == \A r \in released : Cardinality(r.group) >= Min
\* No released figure differs from any union of released figures by fewer than Min businesses.
NothingByDifference == SafeUnions(released)
====
