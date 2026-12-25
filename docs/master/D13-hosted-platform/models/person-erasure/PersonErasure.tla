---- MODULE PersonErasure ----
\* One person is erased from one business on the hosted platform, across every store that holds something about them.
\* The timeline line comes first, the key goes second, and each other store follows on its own. The host can crash
\* at any step. The host's database and the accounts database can each be put back once to an earlier point.
\* The key store is never put back.
EXTENDS Naturals
CONSTANTS LINEFIRST,  \* the person's key is destroyed only after the erasure line is stored outside the host
          DERIVED,    \* what is left to do is worked out from the line and the stores, never remembered
          DEADLINE,   \* an index that keeps failing to be cleaned loses its key anyway, and is built again
          CHECKALL,   \* the erasure is reported done only when every store has been looked at
          KEEPSGOING  \* a store that is put back after the report is cleaned again
Index == {"lookup", "search"}
VARIABLES tomb,     \* the erasure line: none, here (on the host only) or out (also stored outside it)
          key,      \* the person's key: destroying it closes the lines, folded records, files and run journals
          idx,      \* for each index: the number of its key, and whether it holds anything about the person
          live,     \* the index keys that exist
          listed,   \* the accounts database still lists the person as a member of this business
          job,      \* a note that an erasure is under way, for the config that relies on one
          fails, done, saved, back, oldlist, back1
vars == <<tomb, key, idx, live, listed, job, fails, done, saved, back, oldlist, back1>>
None == [tomb |-> "no copy", idx |-> [i \in Index |-> [k |-> 0, has |-> FALSE]]]
Init == /\ tomb = "none" /\ key = TRUE /\ idx = [i \in Index |-> [k |-> 1, has |-> TRUE]]
        /\ live = {<<i, 1>> : i \in Index} /\ listed = TRUE /\ job = FALSE /\ fails = [i \in Index |-> 0]
        /\ done = FALSE /\ saved = None /\ back = FALSE /\ oldlist = FALSE /\ back1 = FALSE
Sign == /\ tomb = "none" /\ tomb' = "here" /\ job' = TRUE
        /\ UNCHANGED <<key, idx, live, listed, fails, done, saved, back, oldlist, back1>>
Ship == /\ tomb = "here" /\ tomb' = "out"
        /\ UNCHANGED <<key, idx, live, listed, job, fails, done, saved, back, oldlist, back1>>
Todo == tomb = "out" /\ (DERIVED \/ job) /\ (KEEPSGOING \/ ~done)
DestroyKey == /\ key /\ (IF LINEFIRST THEN Todo ELSE TRUE) /\ key' = FALSE
              /\ UNCHANGED <<tomb, idx, live, listed, job, fails, done, saved, back, oldlist, back1>>
Fresh(i) == /\ idx' = [idx EXCEPT ![i] = [k |-> @.k + 1, has |-> FALSE]]
            /\ live' = (live \ {<<i, idx[i].k>>}) \cup {<<i, idx[i].k + 1>>}
\* A copy without the person is made under a new key, and the old key is destroyed.
Clean(i) == /\ Todo /\ idx[i].has /\ Fresh(i)
            /\ UNCHANGED <<tomb, key, listed, job, fails, done, saved, back, oldlist, back1>>
CleanFails(i) == /\ Todo /\ idx[i].has /\ (DEADLINE => fails[i] < 2)
                 /\ fails' = [fails EXCEPT ![i] = IF @ < 2 THEN @ + 1 ELSE 1]
                 /\ UNCHANGED <<tomb, key, idx, live, listed, job, done, saved, back, oldlist, back1>>
Late(i) == /\ DEADLINE /\ Todo /\ idx[i].has /\ fails[i] = 2 /\ Fresh(i)
           /\ UNCHANGED <<tomb, key, listed, job, fails, done, saved, back, oldlist, back1>>
Unlist == /\ Todo /\ listed /\ listed' = FALSE
          /\ UNCHANGED <<tomb, key, idx, live, job, fails, done, saved, back, oldlist, back1>>
\* The door writes that the erasure is done, and the person is told.
Report == /\ Todo /\ ~done /\ (CHECKALL => ~key /\ ~listed /\ \A i \in Index : ~idx[i].has) /\ done' = TRUE
          /\ UNCHANGED <<tomb, key, idx, live, listed, job, fails, saved, back, oldlist, back1>>
Crash == /\ job /\ job' = FALSE /\ UNCHANGED <<tomb, key, idx, live, listed, fails, done, saved, back, oldlist, back1>>
Save == /\ ~back /\ saved = None /\ saved' = [tomb |-> tomb, idx |-> idx]
        /\ UNCHANGED <<tomb, key, idx, live, listed, job, fails, done, back, oldlist, back1>>
\* The host is put back. It takes back the lines stored outside it, and an index whose key is gone starts empty.
PutBack == /\ ~back /\ saved # None /\ back' = TRUE /\ job' = FALSE
           /\ tomb' = IF tomb = "out" THEN "out" ELSE saved.tomb
           /\ idx' = [i \in Index |-> IF <<i, saved.idx[i].k>> \in live THEN saved.idx[i]
                                       ELSE [k |-> idx[i].k + 1, has |-> FALSE]]
           /\ live' = {<<i, idx'[i].k>> : i \in Index}
           /\ UNCHANGED <<key, listed, fails, done, saved, oldlist, back1>>
SaveList == /\ ~back1 /\ listed /\ ~oldlist /\ oldlist' = TRUE
            /\ UNCHANGED <<tomb, key, idx, live, listed, job, fails, done, saved, back, back1>>
PutBackList == /\ ~back1 /\ oldlist /\ back1' = TRUE /\ listed' = TRUE
               /\ UNCHANGED <<tomb, key, idx, live, job, fails, done, saved, back, oldlist>>
Idle == UNCHANGED vars
Work == DestroyKey \/ Unlist \/ Report \/ \E i \in Index : Clean(i) \/ CleanFails(i) \/ Late(i)
Next == Sign \/ Ship \/ Work \/ Crash \/ Save \/ PutBack \/ SaveList \/ PutBackList \/ Idle
Spec == /\ Init /\ [][Next]_vars /\ WF_vars(Ship) /\ WF_vars(DestroyKey) /\ WF_vars(Unlist) /\ WF_vars(Report)
        /\ \A i \in Index : WF_vars(Clean(i) \/ CleanFails(i) \/ Late(i))
\* A key that is gone has a line that says why, so a missing key is never a riddle.
KeyGoneIsExplained == ~key => tomb = "out"
\* Once the person is told, nothing about them can be opened or tested: not in a store, not in an older copy of one.
DoneMeansGone == done => /\ ~key
                         /\ \A i \in Index : /\ idx[i].has => <<i, idx[i].k>> \notin live
                                             /\ saved.idx[i].has => <<i, saved.idx[i].k>> \notin live
\* An erasure that was signed and stored ends, whatever fails on the way.
ErasureEnds == (tomb = "out") ~> done
\* A list that is put back after the report loses the person again.
ListForgetsAgain == done ~> ~listed
====
