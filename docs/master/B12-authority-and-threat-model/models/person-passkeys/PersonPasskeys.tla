---- MODULE PersonPasskeys ----
\* The passkeys of one person, at the accounts and in each box they are in (B12, 5.5; EE-342).
\* A person begins with passkey k1. The accounts keep the changes in order, and each box is told of them later, by the person's
\* own command line. Every box checks each change by a passkey it has. "atk" is a passkey of somebody else.
\* The constants are the design's rules. Each .cfg but design.cfg leaves one out, and stolen.cfg says what they do not stop.
EXTENDS Naturals, Sequences
CONSTANTS
  CHECKSBY,   \* a box takes an added passkey only by the answer of one it has, and not on the front's word
  ASKS,       \* a new passkey counts only when whoever sits at the command line says it is theirs
  CHECKSNOW,  \* a removal is written only while both passkeys count and one is left
  JOURNAL,    \* a box that was away is told every change it missed, in order, and not only the newest
  COUNTSNOW,  \* a device's key acts only while the passkey that let it in counts in that box
  STOLEN      \* somebody has passkey k1 itself and goes to a box behind the accounts' back
Own == {"k1", "k2", "k3"}
Boxes == {"space", "org"}
MaxChanges == 3
VARIABLES journal, counts, waits, answered, up, on, off, device, late
vars == <<journal, counts, waits, answered, up, on, off, device, late>>

Init == journal = <<>> /\ counts = {"k1"} /\ waits = "none" /\ answered = {} /\ late = FALSE
  /\ up = [b \in Boxes |-> FALSE] /\ on = [b \in Boxes |-> {}] /\ off = [b \in Boxes |-> {}] /\ device = [b \in Boxes |-> {}]

Said == {journal[i].key : i \in DOMAIN journal}
Added == {journal[i].key : i \in {j \in DOMAIN journal : journal[j].does = "adds"}}
Writes(does, k, by) == journal' = Append(journal, [does |-> does, key |-> k, by |-> by])

\* The page: a new passkey is made there, by its person or by somebody who saw the screen.
Make == waits = "none" /\ Len(journal) < MaxChanges /\ \E k \in (Own \cup {"atk"}) \ (counts \cup Said \cup {"k1"}) : waits' = k
  /\ UNCHANGED <<journal, counts, answered, up, on, off, device, late>>
\* An earlier one said yes to it, and the person at the command line did.
Yes == waits # "none" /\ (ASKS => waits # "atk") /\ \E by \in counts : Writes("adds", waits, by)
  /\ counts' = counts \cup {waits} /\ waits' = "none" /\ UNCHANGED <<answered, up, on, off, device, late>>
No == waits # "none" /\ waits' = "none" /\ UNCHANGED <<journal, counts, answered, up, on, off, device, late>>

\* One passkey answers that another goes. Two pages can be open at once, so the answer and the writing of it are two steps.
Answer == \E k, by \in counts : k # by /\ answered' = answered \cup {<<k, by>>}
  /\ UNCHANGED <<journal, counts, waits, up, on, off, device, late>>
Remove == Len(journal) < MaxChanges /\ \E a \in answered : answered' = answered \ {a}
  /\ (IF a[1] \in counts /\ (CHECKSNOW => a[2] \in counts)
     THEN Writes("removes", a[1], a[2]) /\ counts' = counts \ {a[1]}
     ELSE UNCHANGED <<journal, counts>>)
  /\ UNCHANGED <<waits, up, on, off, device, late>>

\* A box is founded with the first passkey and every one added since. A removal is told to it like any other.
Found(b) == ~up[b] /\ up' = [up EXCEPT ![b] = TRUE] /\ on' = [on EXCEPT ![b] = {"k1"} \cup Added]
  /\ UNCHANGED <<journal, counts, waits, answered, off, device, late>>

Missing(b, i) == IF journal[i].does = "adds" THEN journal[i].key \notin on[b] \cup off[b] ELSE journal[i].key \notin off[b]
Missed(b) == {i \in DOMAIN journal : Missing(b, i)}
Next1(b) == IF JOURNAL THEN CHOOSE i \in Missed(b) : \A j \in Missed(b) : i <= j ELSE Len(journal)
\* Whether the box takes this change by what it has itself.
Takes(b, c) == (CHECKSBY => c.by \in on[b]) /\ (c.does = "removes" => c.key \in on[b] /\ on[b] # {c.key})
Tell(b) == up[b] /\ Missed(b) # {} /\ Missing(b, Next1(b)) /\ LET c == journal[Next1(b)] IN Takes(b, c)
  /\ on' = [on EXCEPT ![b] = IF c.does = "adds" THEN @ \cup {c.key} ELSE @ \ {c.key}]
  /\ off' = [off EXCEPT ![b] = IF c.does = "adds" THEN @ ELSE @ \cup {c.key}]
  /\ UNCHANGED <<journal, counts, waits, answered, up, device, late>>

\* The front says that a passkey was added, with nobody's answer but that passkey's own.
Lie(b) == up[b] /\ ~CHECKSBY /\ on' = [on EXCEPT ![b] = @ \cup {"atk"}] /\ UNCHANGED <<journal, counts, waits, answered, up, off, device, late>>
\* Whoever has passkey k1 itself lets their own in, at one box and nowhere else.
Plant(b) == up[b] /\ STOLEN /\ "k1" \in on[b] /\ on' = [on EXCEPT ![b] = @ \cup {"atk"}] /\ UNCHANGED <<journal, counts, waits, answered, up, off, device, late>>

LetIn(b) == up[b] /\ \E k \in on[b] : device' = [device EXCEPT ![b] = @ \cup {k}] /\ UNCHANGED <<journal, counts, waits, answered, up, on, off, late>>
Act(b) == \E k \in device[b] : (COUNTSNOW => k \in on[b]) /\ late' = (late \/ k \in off[b]) /\ UNCHANGED <<journal, counts, waits, answered, up, on, off, device>>

Next == Make \/ Yes \/ No \/ Answer \/ Remove \/ \E b \in Boxes : Found(b) \/ Tell(b) \/ Lie(b) \/ Plant(b) \/ LetIn(b) \/ Act(b)
Spec == Init /\ [][Next]_vars

\* Rules
OnlyTheirs == "atk" \notin counts /\ \A b \in Boxes : "atk" \notin on[b]
OneIsLeft == counts # {} /\ \A b \in Boxes : up[b] => on[b] # {}
\* A box that missed something can always take the next change, however long it was away.
NeverStuck == \A b \in Boxes : up[b] /\ Missed(b) # {} => Missing(b, Next1(b)) /\ Takes(b, journal[Next1(b)])
SameAtTheEnd == \A b \in Boxes : up[b] /\ Missed(b) = {} => on[b] = counts
RemovedIsOver == ~late
====
