---- MODULE BusinessList ----
\* One person founds one business and may close it. Three places keep something about it: the Naive platform's own
\* timeline (its `box` node), the business's Durable Object with its key, and the row in D1 that sign-in shows.
\* Any step can be the last before a crash, D1 can be put back once to an earlier point, and an answer can be lost.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS TIMELINEFIRST, \* the founding is a line on the platform's timeline before any row or object exists
          SAVEDID,       \* the page saves the business id before it sends, so a second try carries the same id
          RESUME,        \* the platform's alarm picks up a founding or a delete that stopped half way
          DELETEFIRST,   \* the delete is a line before the object and its key are shredded
          PLACEINLIST,   \* the follower keeps its place in D1, in the transaction that changes the row
          NEXTONLY       \* a line changes the row only when it is the next one after that place
Ids == {1, 2}
VARIABLES lines, object, row, place, own, tries, alive, restored
vars == <<lines, object, row, place, own, tries, alive, restored>>
Fold(s, i) == LET mine == SelectSeq(s, LAMBDA l : l[1] = i) IN IF mine = <<>> THEN "absent" ELSE mine[Len(mine)][2]
Node(i) == Fold(lines, i)
Shown(st) == IF st \in {"absent", "deleted"} THEN "none" ELSE st
RowsAt(n) == [i \in Ids |-> Shown(Fold(SubSeq(lines, 1, n), i))]
Say(i, st) == lines' = Append(lines, <<i, st>>)
Works == RESUME \/ alive
Init == /\ lines = <<>> /\ object = [i \in Ids |-> "none"] /\ row = [i \in Ids |-> "none"] /\ place = 0 /\ own = 0
        /\ tries = 0 /\ alive = TRUE /\ restored = FALSE
\* The person presses "found". The answer can be lost, so they may press again.
Found == /\ tries < 2 /\ tries' = tries + 1
         /\ LET i == IF SAVEDID THEN 1 ELSE tries + 1 IN
            IF TIMELINEFIRST
            THEN /\ (IF Node(i) = "absent" THEN Say(i, "provisioning") ELSE UNCHANGED lines) /\ UNCHANGED row
            ELSE /\ row' = [row EXCEPT ![i] = "provisioning"] /\ UNCHANGED lines
         /\ UNCHANGED <<object, place, own, alive, restored>>
\* Only without TIMELINEFIRST: the line that should have come first.
FoundLater(i) == /\ ~TIMELINEFIRST /\ row[i] = "provisioning" /\ Node(i) = "absent" /\ Say(i, "provisioning")
                 /\ UNCHANGED <<object, row, place, own, tries, alive, restored>>
Make(i) == /\ Works /\ Node(i) = "provisioning" /\ object[i] = "none" /\ object' = [object EXCEPT ![i] = "ready"]
           /\ UNCHANGED <<lines, row, place, own, tries, alive, restored>>
Provisioned(i) == /\ Works /\ Node(i) = "provisioning" /\ object[i] = "ready" /\ Say(i, "active")
                  /\ UNCHANGED <<object, row, place, own, tries, alive, restored>>
Close(i) == /\ Node(i) = "active" /\ Len(lines) < 5 /\ Say(i, "closing")
            /\ UNCHANGED <<object, row, place, own, tries, alive, restored>>
Cancel(i) == /\ Node(i) = "closing" /\ Len(lines) < 5 /\ Say(i, "active")
             /\ UNCHANGED <<object, row, place, own, tries, alive, restored>>
Delete(i) == /\ Node(i) = "closing" /\ (DELETEFIRST \/ object[i] = "shredded") /\ Say(i, "deleted")
             /\ UNCHANGED <<object, row, place, own, tries, alive, restored>>
Shred(i) == /\ Works /\ object[i] = "ready" /\ Node(i) = (IF DELETEFIRST THEN "deleted" ELSE "closing")
            /\ object' = [object EXCEPT ![i] = "shredded"] /\ UNCHANGED <<lines, row, place, own, tries, alive, restored>>
\* The process that was founding or deleting dies.
Crash == /\ alive /\ alive' = FALSE /\ UNCHANGED <<lines, object, row, place, own, tries, restored>>
At == IF PLACEINLIST THEN place ELSE own
Follow == /\ At < Len(lines) /\ LET l == lines[At + 1] IN row' = [row EXCEPT ![l[1]] = Shown(l[2])]
          /\ (IF PLACEINLIST THEN place' = place + 1 /\ UNCHANGED own ELSE own' = own + 1 /\ UNCHANGED place)
          /\ UNCHANGED <<lines, object, tries, alive, restored>>
\* A slow copy of an earlier write reaches D1 after later ones.
LateCopy(n) == /\ n < At /\ ~NEXTONLY /\ LET l == lines[n] IN row' = [row EXCEPT ![l[1]] = Shown(l[2])]
               /\ UNCHANGED <<lines, object, place, own, tries, alive, restored>>
\* D1 is put back: the rows and anything else kept there return to an earlier point together.
Restore == /\ ~restored /\ restored' = TRUE
           /\ \E n \in 0..At : n < At /\ row' = RowsAt(n) /\ (IF PLACEINLIST THEN place' = n ELSE UNCHANGED place)
           /\ UNCHANGED <<lines, object, own, tries, alive>>
Settled == /\ \A i \in Ids : /\ Node(i) \in {"absent", "active", "closing", "deleted"}
                             /\ (Node(i) = "deleted" => object[i] = "shredded") /\ (Node(i) = "absent" => row[i] = "none")
           /\ At = Len(lines)
Done == Settled /\ UNCHANGED vars
Next == \/ Found \/ Crash \/ Follow \/ Restore \/ Done \/ \E n \in 1..5 : LateCopy(n)
        \/ \E i \in Ids : FoundLater(i) \/ Make(i) \/ Provisioned(i) \/ Close(i) \/ Cancel(i) \/ Delete(i) \/ Shred(i)
Spec == Init /\ [][Next]_vars
\* Pressing "found" twice founds one business.
OneFounding == Cardinality({i \in Ids : Node(i) # "absent"}) <= 1
\* Every business in the list was founded.
ListedWasFounded == \A i \in Ids : row[i] # "none" => Node(i) # "absent"
\* A business that is open, or whose close can still be cancelled, has its data and its key.
OpenHasItsData == \A i \in Ids : Node(i) \in {"active", "closing"} => object[i] = "ready"
\* When the follower has nothing left to do, the list says what the timeline says.
ListMatches == At = Len(lines) => \A i \in Ids : row[i] = Shown(Node(i))
====
