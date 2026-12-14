--------------------------- MODULE BatchSession ---------------------------
\* Batches of person decisions (PR #557 section 4, folded: a batch is a derived kind over decision nodes).
\* d1 -> d2 -> d3: a decision depends on the one before it. A session answers the ready batch.
\* After a session the locked batches are regrouped, because answers can change the plan.
\* FreezeDone = TRUE: the regroup never moves a decision a person answered, so a done batch never changes.
\* FreezeDone = FALSE: the regroup recomputes every batch from the plan. That is the bug path.
\* Freezing only the answered decisions is not enough: TLC found a regroup that puts a new, unanswered decision
\* into a done batch, so the fix also keeps every unanswered decision out of done batches.
EXTENDS Naturals
CONSTANTS FreezeDone
D == {1, 2, 3}
B == {1, 2, 3}
Dep(e, d) == e < d   \* e must be answered before d
VARIABLES batchOf, answered, doneSeen
vars == <<batchOf, answered, doneSeen>>

Ordered(f) == \A d, e \in D : Dep(e, d) => f[e] <= f[d]
Members(f, b) == {d \in D : f[d] = b}
IsDone(f, a, b) == Members(f, b) # {} /\ \A d \in Members(f, b) : a[d]
Ready(f, a, b) == \A c \in B : c < b => (Members(f, c) = {} \/ IsDone(f, a, c))

Init == batchOf = [d \in D |-> d] /\ answered = [d \in D |-> FALSE] /\ doneSeen = [b \in B |-> {}]

\* The person answers a decision of a ready batch whose own upstream decisions are answered.
Answer(d) == /\ ~answered[d] /\ Ready(batchOf, answered, batchOf[d])
             /\ \A e \in D : Dep(e, d) => answered[e]
             /\ answered' = [answered EXCEPT ![d] = TRUE]
             /\ doneSeen' = [b \in B |-> IF doneSeen[b] = {} /\ IsDone(batchOf, answered', b)
                                          THEN Members(batchOf, b) ELSE doneSeen[b]]
             /\ UNCHANGED batchOf
\* Regroup after a session: any assignment that keeps the dependency order.
Regroup == /\ \E f \in [D -> B] :
                /\ Ordered(f)
                /\ FreezeDone => \A d \in D : answered[d] => f[d] = batchOf[d]
                \* and nothing unanswered is put into a batch that is already done
                /\ FreezeDone => \A d \in D : ~answered[d] => doneSeen[f[d]] = {}
                /\ f # batchOf
                /\ batchOf' = f
           /\ UNCHANGED <<answered, doneSeen>>
Done == /\ \A d \in D : answered[d] /\ UNCHANGED vars

Next == Regroup \/ Done \/ \E d \in D : Answer(d)

\* A decision never sits in an earlier batch than one it depends on.
OrderHolds == Ordered(batchOf)
\* A batch that was done keeps the decisions it had.
DoneNeverChanges == \A b \in B : doneSeen[b] # {} => Members(batchOf, b) = doneSeen[b]
=============================================================================
