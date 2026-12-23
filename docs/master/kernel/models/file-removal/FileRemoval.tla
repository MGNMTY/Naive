---- MODULE FileRemoval ----
\* Large files of one box: each is stored outside the host under the hash of its encrypted bytes, before the line that
\* names it, and one that no line has named for 30 days is removed. A put, a send and a removal can overlap, a call
\* outside can arrive after its sender gave up, and the host can crash or be put back to any earlier point.
\* One content is put again and again. Encrypted another time it has another name, so name n is its nth encryption.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS CHECKNOTE, \* the transaction that writes a line refuses a name the host has no note of
          ASKMARK,   \* before that, a send asks outside whether a file no line names yet was marked for removal
          MARKFIRST, \* a removal is marked outside, and answered, before the file is removed
          NEWNAME,   \* a put passes over a name that was marked, so a removed name is never used again
          ONEATATIME \* a put and a removal of the same host wait for each other
Names == {1, 2}
Acts == {1, 2}
VARIABLES there, marks, note, line, shipped, had, asked, going, step, lateMark, lateRemove, awake, past, rollbacks
vars == <<there, marks, note, line, shipped, had, asked, going, step, lateMark, lateRemove, awake, past, rollbacks>>
Range(s) == {s[i] : i \in 1..Len(s)}
Init == /\ there = {} /\ marks = {} /\ note = [n \in Names |-> "none"] /\ line = <<>> /\ shipped = <<>>
        /\ had = {} /\ asked = [a \in Acts |-> 0] /\ going = 0 /\ step = "idle" /\ lateMark = {} /\ lateRemove = {}
        /\ awake = TRUE /\ past = {} /\ rollbacks = 0
\* Every state the database was committed in is a point it can be put back to.
Commit(l, t) == /\ line' = l /\ note' = t
                /\ past' = IF rollbacks = 0 THEN past \cup {<<line, note>>} ELSE past
Used(n) == NEWNAME /\ n \in marks
Put(n) == /\ awake /\ (ONEATATIME => step = "idle")
          /\ ~Used(n) /\ \A m \in Names : m < n => Used(m)
          /\ there' = there \cup {n} /\ had' = had \cup {n}
          /\ Commit(line, [note EXCEPT ![n] = IF @ = "named" THEN @ ELSE "kept"])
          /\ UNCHANGED <<marks, shipped, asked, going, step, lateMark, lateRemove, awake, rollbacks>>
Month(n) == /\ note[n] = "kept" /\ Commit(line, [note EXCEPT ![n] = "old"])
            /\ UNCHANGED <<there, marks, shipped, had, asked, going, step, lateMark, lateRemove, awake, rollbacks>>
\* A send in two steps: it asks outside, then writes its line.
Ask(a, n) == /\ awake /\ asked[a] = 0 /\ n \in had /\ Len(line) < Cardinality(Acts)
             /\ (ASKMARK => (note[n] = "named" \/ n \notin marks)) /\ asked' = [asked EXCEPT ![a] = n]
             /\ UNCHANGED <<there, marks, note, line, shipped, had, going, step, lateMark, lateRemove, awake, past, rollbacks>>
\* A send that finds the mark drops the note, so the append refuses the name.
Drop(n) == /\ ASKMARK /\ awake /\ n \in had /\ n \in marks /\ note[n] \in {"kept", "old"} /\ Commit(line, [note EXCEPT ![n] = "none"])
           /\ UNCHANGED <<there, marks, shipped, had, asked, going, step, lateMark, lateRemove, awake, rollbacks>>
Land(a) == /\ awake /\ asked[a] # 0 /\ asked' = [asked EXCEPT ![a] = 0]
           /\ IF Len(line) < Cardinality(Acts) /\ (CHECKNOTE => note[asked[a]] # "none")
              THEN Commit(Append(line, asked[a]), [note EXCEPT ![asked[a]] = "named"])
              ELSE UNCHANGED <<line, note, past>>
           /\ UNCHANGED <<there, marks, shipped, had, going, step, lateMark, lateRemove, awake, rollbacks>>
Ship == /\ awake /\ Len(line) > Len(shipped) /\ shipped' = Append(shipped, line[Len(shipped) + 1])
        /\ UNCHANGED <<there, marks, note, line, had, asked, going, step, lateMark, lateRemove, awake, past, rollbacks>>
\* A removal in three steps. The note goes first, in one transaction with the look at whether a line names the file.
Leave(n) == /\ awake /\ step = "idle" /\ n \in there /\ note[n] = "old" /\ going' = n
            /\ step' = (IF MARKFIRST THEN "mark" ELSE "remove") /\ Commit(line, [note EXCEPT ![n] = "none"])
            /\ UNCHANGED <<there, marks, shipped, had, asked, lateMark, lateRemove, awake, rollbacks>>
Mark == /\ awake /\ step = "mark" /\ marks' = marks \cup {going} /\ step' = "remove"
        /\ UNCHANGED <<there, note, line, shipped, had, asked, going, lateMark, lateRemove, awake, past, rollbacks>>
MarkGivenUp == /\ awake /\ step = "mark" /\ lateMark' = lateMark \cup {going} /\ step' = "idle" /\ going' = 0
               /\ UNCHANGED <<there, marks, note, line, shipped, had, asked, lateRemove, awake, past, rollbacks>>
Remove == /\ awake /\ step = "remove" /\ there' = there \ {going} /\ step' = "idle" /\ going' = 0
          /\ UNCHANGED <<marks, note, line, shipped, had, asked, lateMark, lateRemove, awake, past, rollbacks>>
RemoveGivenUp == /\ awake /\ step = "remove" /\ lateRemove' = lateRemove \cup {going} /\ step' = "idle" /\ going' = 0
                 /\ UNCHANGED <<there, marks, note, line, shipped, had, asked, lateMark, awake, past, rollbacks>>
Arrive(n) == /\ \/ n \in lateMark /\ marks' = marks \cup {n} /\ lateMark' = lateMark \ {n} /\ UNCHANGED <<there, lateRemove>>
                \/ n \in lateRemove /\ there' = there \ {n} /\ lateRemove' = lateRemove \ {n} /\ UNCHANGED <<marks, lateMark>>
             /\ UNCHANGED <<note, line, shipped, had, asked, going, step, awake, past, rollbacks>>
\* The next sweep meets a file the host has no note of: one already marked is removed, any other starts its 30 days.
Again(n) == /\ awake /\ step = "idle" /\ n \in there /\ note[n] = "none"
            /\ IF n \in marks THEN step' = "remove" /\ going' = n /\ UNCHANGED <<note, line, past>>
                              ELSE UNCHANGED <<step, going>> /\ Commit(line, [note EXCEPT ![n] = "kept"])
            /\ UNCHANGED <<there, marks, shipped, had, asked, lateMark, lateRemove, awake, rollbacks>>
Down == awake' = FALSE /\ step' = "idle" /\ going' = 0 /\ asked' = [a \in Acts |-> 0]
Crash == /\ awake /\ Down /\ \/ UNCHANGED <<lateMark, lateRemove>>
                             \/ step = "mark" /\ lateMark' = lateMark \cup {going} /\ UNCHANGED lateRemove
                             \/ step = "remove" /\ lateRemove' = lateRemove \cup {going} /\ UNCHANGED lateMark
         /\ UNCHANGED <<there, marks, note, line, shipped, had, past, rollbacks>>
PutBack == /\ awake /\ rollbacks = 0 /\ rollbacks' = 1 /\ Down /\ past' = {}
           /\ \E p \in past : line' = p[1] /\ note' = p[2]
           /\ UNCHANGED <<there, marks, shipped, had, lateMark, lateRemove>>
\* Every shipped line is taken back first, and what a line names is noted with it.
Wake == /\ ~awake /\ awake' = TRUE
        /\ LET l == IF Len(shipped) > Len(line) THEN shipped ELSE line
           IN line' = l /\ note' = [n \in Names |-> IF n \in Range(l) THEN "named" ELSE note[n]]
        /\ UNCHANGED <<there, marks, shipped, had, asked, going, step, lateMark, lateRemove, past, rollbacks>>
Next == \/ \E n \in Names : Put(n) \/ Month(n) \/ Leave(n) \/ Drop(n) \/ Arrive(n) \/ Again(n) \/ \E a \in Acts : Ask(a, n)
        \/ \E a \in Acts : Land(a)
        \/ Ship \/ Mark \/ MarkGivenUp \/ Remove \/ RemoveGivenUp \/ Crash \/ PutBack \/ Wake
Spec == Init /\ [][Next]_vars
\* Every file a line names is stored, and nothing on its way will remove it.
FileIsThere == awake => \A n \in Range(line) : n \in there /\ n \notin lateRemove
====
