---- MODULE StoreBox ----
\* One box on Cloudflare: its timeline is in a Durable Object's SQLite, each line is shipped to R2, and a program run
\* in another object writes through the door. A run sends each act until it is told the act landed.
\* The object can crash at any step, and its SQLite can be put back to an earlier point.
EXTENDS Naturals, Sequences
CONSTANTS SEALFIRST,   \* the run keeps the signed act in its journal before it sends it, so a retry sends the same bytes
          WAKECHECK,   \* a waking object takes back every shipped line it lacks before it serves anything
          READSHIPPED, \* a read that leaves the object shows shipped lines only
          FILEFIRST,   \* a large file is stored before the line that names it
          LATE,        \* one write to R2 may land long after the object gave up on it
          IFABSENT,    \* a write never replaces a line that is already stored at its sequence
          COMPARES     \* when a line is already stored there, the object compares it with its own, and stops if it differs
Acts == {1, 2}
VARIABLES journal, tries, asked, run, line, shipped, files, seen, object, rollbacks,
          flight       \* the write that is still under way: none, its sequence and line, or over
vars == <<journal, tries, asked, run, line, shipped, files, seen, object, rollbacks, flight>>
Range(s) == {s[i] : i \in 1..Len(s)}
Prefix(s, n) == SubSeq(s, 1, n)
Least(a, b) == IF a < b THEN a ELSE b
\* Another line than the object's own is stored at one of its sequences.
Other == \E i \in 1..Least(Len(line), Len(shipped)) : line[i] # shipped[i]
\* The object takes its line i for stored.
Stored(i) == i <= Len(shipped) /\ (LATE /\ COMPARES => line[i] = shipped[i])
Init == /\ journal = [a \in Acts |-> 0] /\ tries = [a \in Acts |-> 0] /\ asked = [a \in Acts |-> FALSE]
        /\ run = [a \in Acts |-> "todo"] /\ line = <<>> /\ shipped = <<>> /\ files = {} /\ seen = {}
        /\ object = "awake" /\ rollbacks = 0 /\ flight = <<>>
Seal(a) == /\ SEALFIRST /\ journal[a] = 0 /\ journal' = [journal EXCEPT ![a] = 1]
           /\ UNCHANGED <<tries, asked, run, line, shipped, files, seen, object, rollbacks, flight>>
StoreFile(a) == /\ a \notin files /\ (FILEFIRST \/ \E l \in Range(line) : l[1] = a) /\ files' = files \cup {a}
                /\ UNCHANGED <<journal, tries, asked, run, line, shipped, seen, object, rollbacks, flight>>
\* The bytes are the act and its salt. The door answers the same bytes with the first line, and refuses other bytes.
Send(a) == /\ object = "awake" /\ run[a] = "todo" /\ ~asked[a] /\ tries[a] < 3
           /\ (SEALFIRST => journal[a] = 1) /\ (FILEFIRST => a \in files)
           /\ tries' = [tries EXCEPT ![a] = @ + 1]
           /\ LET bytes == <<a, IF SEALFIRST THEN 1 ELSE tries[a] + 1>> IN
              IF \E l \in Range(line) : l[1] = a /\ l # bytes
              THEN run' = [run EXCEPT ![a] = "refused"] /\ UNCHANGED <<asked, line>>
              ELSE /\ asked' = [asked EXCEPT ![a] = TRUE] /\ UNCHANGED run
                   /\ line' = IF bytes \in Range(line) THEN line ELSE Append(line, bytes)
           /\ UNCHANGED <<journal, shipped, files, seen, object, rollbacks, flight>>
Ship == /\ object = "awake" /\ Len(line) > Len(shipped) /\ (LATE /\ COMPARES => ~Other)
        /\ shipped' = Append(shipped, line[Len(shipped) + 1])
        /\ UNCHANGED <<journal, tries, asked, run, line, files, seen, object, rollbacks, flight>>
\* A write to R2 gets no answer. It may still land, whatever happened to the object since.
Leave == /\ LATE /\ object = "awake" /\ flight = <<>> /\ Len(line) > Len(shipped) /\ ~Other
         /\ flight' = <<Len(shipped) + 1, line[Len(shipped) + 1]>>
         /\ UNCHANGED <<journal, tries, asked, run, line, shipped, files, seen, object, rollbacks>>
Land == /\ Len(flight) = 2 /\ flight' = <<0>>
        /\ shipped' = IF flight[1] = Len(shipped) + 1 THEN Append(shipped, flight[2])
                      ELSE IF ~IFABSENT /\ flight[1] <= Len(shipped) THEN [shipped EXCEPT ![flight[1]] = flight[2]]
                      ELSE shipped
        /\ UNCHANGED <<journal, tries, asked, run, line, files, seen, object, rollbacks>>
\* The object finds another line at its sequence. It stops, and a person is called.
Stop == /\ LATE /\ COMPARES /\ object = "awake" /\ Other /\ object' = "stopped"
        /\ UNCHANGED <<journal, tries, asked, run, line, shipped, files, seen, rollbacks, flight>>
\* The run is told once the line is shipped.
Receipt(a) == /\ object = "awake" /\ asked[a]
              /\ \E i \in 1..Len(line) : /\ line[i][1] = a /\ Stored(i) /\ seen' = seen \cup {line[i]}
              /\ run' = [run EXCEPT ![a] = "done"] /\ asked' = [asked EXCEPT ![a] = FALSE]
              /\ UNCHANGED <<journal, tries, line, shipped, files, object, rollbacks, flight>>
Show == /\ object = "awake"
        /\ \E i \in 1..Len(line) : (READSHIPPED => Stored(i)) /\ line[i] \notin seen /\ seen' = seen \cup {line[i]}
        /\ UNCHANGED <<journal, tries, asked, run, line, shipped, files, object, rollbacks, flight>>
Crash == /\ object = "awake" /\ object' = "asleep" /\ asked' = [a \in Acts |-> FALSE]
         /\ UNCHANGED <<journal, tries, run, line, shipped, files, seen, rollbacks, flight>>
Rollback == /\ rollbacks = 0 /\ Len(line) > 0 /\ rollbacks' = 1 /\ object' = "asleep" /\ asked' = [a \in Acts |-> FALSE]
            /\ \E n \in 0..(Len(line) - 1) : line' = Prefix(line, n)
            /\ UNCHANGED <<journal, tries, run, shipped, files, seen, flight>>
Wake == /\ object = "asleep" /\ object' = IF LATE /\ COMPARES /\ Other THEN "stopped" ELSE "awake"
        /\ line' = IF WAKECHECK /\ Len(shipped) > Len(line) /\ ~(LATE /\ COMPARES /\ Other) THEN shipped ELSE line
        /\ UNCHANGED <<journal, tries, asked, run, shipped, files, seen, rollbacks, flight>>
Done == (object = "stopped" \/ \A a \in Acts : run[a] # "todo" \/ tries[a] = 3) /\ UNCHANGED vars
Next == \/ \E a \in Acts : Seal(a) \/ StoreFile(a) \/ Send(a) \/ Receipt(a)
        \/ Ship \/ Leave \/ Land \/ Stop \/ Show \/ Crash \/ Rollback \/ Wake \/ Done
Spec == Init /\ [][Next]_vars
\* What anyone outside was told or shown is on the timeline whenever the object serves.
SeenIsKept == object = "awake" => seen \subseteq Range(line)
\* The object never writes a line at a sequence that was shipped for another act.
OneHistory == object = "awake" => \A i \in 1..Len(shipped) : i <= Len(line) /\ line[i] = shipped[i]
\* What anyone outside was told or shown is stored outside the object for good, so no two lines were ever told at one sequence.
ToldIsStored == seen \subseteq Range(shipped)
\* A retry of an act that landed is never refused.
RetryIsAnswered == \A a \in Acts : run[a] # "refused"
\* An act is on the timeline at most once.
Once == \A i, j \in 1..Len(line) : line[i][1] = line[j][1] => i = j
\* No line names a file that is not stored.
FileIsThere == \A l \in Range(line) : l[1] \in files
====
