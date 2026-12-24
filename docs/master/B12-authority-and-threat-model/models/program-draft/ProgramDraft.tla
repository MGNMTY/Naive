---- MODULE ProgramDraft ----
\* One record of a type with a decision class, and the one write that passes that class: a program's own run, while the
\* record is only proposed and no person has acted on it. A write is judged first and lands later, under the record's lock.
\* The runner, an agent, and a caller that says it is a program (a kit, a batched call) all ask. A person writes through
\* the door, changes the file by hand, removes it, writes beside it, clears a held draft or adds a gate rule, at any step.
EXTENDS Naturals
CONSTANTS MARK,     \* being a program is the runner's own mark, never a word the caller says
          AGENT,    \* an agent's own write is held by the class
          ALONE,    \* any other reason for holding still holds: a gate rule, an open decision, a goal it would settle
          STAGE,    \* a record leaves the proposed stage, and changes past it, only by a person
          LOG,      \* a person's line about the record, or about a file beside it, holds
          BYTES,    \* the last line names the bytes in the file, so a change by hand holds
          GONE,     \* a record that is missing while the log has lines for it holds
          DRAFT,    \* a version that was put to a person holds, one that is cleared now included
          AGAIN,    \* the rule is asked again, and the version compared, under the record's lock
          LOCK      \* a person's write through the door takes the same lock
MaxRev == 4
NoAsk == [w |-> "nobody", to |-> "absent", rev |-> 0, other |-> FALSE, step |-> "none"]
VARIABLES stage, rev, lines, same, waiting, other, theirs, ask, live
vars == <<stage, rev, lines, same, waiting, other, theirs, ask, live>>
\* theirs and live are what happened, which the door cannot see: whether a person acted, and each live write that is not theirs.
Init == /\ rev = 0 /\ lines = {} /\ waiting = FALSE /\ other = FALSE /\ ask = NoAsk /\ live = {}
        /\ \/ stage = "absent" /\ same = TRUE /\ theirs = FALSE
           \/ stage = "proposed" /\ same = FALSE /\ theirs = TRUE    \* a file nothing in the log explains
\* What the log, the file and the drafts say, asked twice. Who asks and what else holds is asked once, when it is judged.
Acted(to) ==   \/ STAGE /\ (to = "past" \/ stage = "past")
               \/ LOG /\ "person" \in lines
               \/ BYTES /\ stage # "absent" /\ ~same
               \/ GONE /\ stage = "absent" /\ lines # {}
               \/ DRAFT /\ (waiting \/ "draft" \in lines)
Held(w, to) == (AGENT /\ w = "agent") \/ (MARK /\ w = "claims") \/ (ALONE /\ other) \/ Acted(to)
Judge(w, to) == /\ ask = NoAsk /\ rev < MaxRev
                /\ IF Held(w, to)
                   THEN waiting' = TRUE /\ lines' = lines \cup {"draft"} /\ UNCHANGED ask
                   ELSE ask' = [w |-> w, to |-> to, rev |-> rev, other |-> other, step |-> "judged"] /\ UNCHANGED <<waiting, lines>>
                /\ UNCHANGED <<stage, rev, same, other, theirs, live>>
Compare == /\ ask.step = "judged"
           /\ IF AGAIN /\ (ask.rev # rev \/ Acted(ask.to)) THEN ask' = NoAsk ELSE ask' = [ask EXCEPT !.step = "compared"]
           /\ UNCHANGED <<stage, rev, lines, same, waiting, other, theirs, live>>
Land == /\ ask.step = "compared"
        /\ live' = live \cup {[w |-> ask.w, to |-> ask.to, theirs |-> theirs, other |-> ask.other, waiting |-> waiting]}
        /\ stage' = ask.to /\ rev' = rev + 1 /\ lines' = lines \cup {"run"} /\ same' = TRUE /\ ask' = NoAsk
        /\ UNCHANGED <<waiting, other, theirs>>
Free == ask.step # "compared"
\* A person's write through the door. A yes to a held draft clears it.
Writes(to) == /\ rev < MaxRev /\ (LOCK => Free) /\ stage' = to /\ rev' = rev + 1 /\ lines' = lines \cup {"person"} /\ same' = TRUE
              /\ waiting' \in {waiting, FALSE} /\ theirs' = TRUE /\ UNCHANGED <<other, ask, live>>
ByHand == /\ Free /\ stage = "proposed" /\ rev < MaxRev /\ rev' = rev + 1 /\ same' = FALSE /\ theirs' = TRUE
          /\ UNCHANGED <<stage, lines, waiting, other, ask, live>>
\* A file the log never knew leaves no trace once it is removed, and nothing of a person's to write over either.
Removes == /\ Free /\ stage # "absent" /\ rev < MaxRev /\ stage' = "absent" /\ rev' = rev + 1 /\ theirs' = (lines # {})
           /\ UNCHANGED <<lines, same, waiting, other, ask, live>>
Beside == /\ Free /\ stage # "absent" /\ lines' = lines \cup {"person"} /\ theirs' = TRUE
          /\ UNCHANGED <<stage, rev, same, waiting, other, ask, live>>
Clears == /\ Free /\ waiting /\ waiting' = FALSE /\ theirs' = TRUE /\ UNCHANGED <<stage, rev, lines, same, other, ask, live>>
Rules == /\ Free /\ ~other /\ other' = TRUE /\ UNCHANGED <<stage, rev, lines, same, waiting, theirs, ask, live>>
Done == rev = MaxRev /\ ask.step = "none" /\ UNCHANGED vars
Next == \/ \E w \in {"runner", "agent", "claims"}, to \in {"proposed", "past"} : Judge(w, to)
        \/ Compare \/ Land \/ \E to \in {"proposed", "past"} : Writes(to)
        \/ ByHand \/ Removes \/ Beside \/ Clears \/ Rules \/ Done
Spec == Init /\ [][Next]_vars
\* Only the runner writes such a record live, beside a person.
OnlyTheRunner == \A l \in live : l.w = "runner"
\* Only a person takes a record out of its proposed stage.
OnlyAPersonApproves == \A l \in live : l.to = "proposed"
\* Nothing a person did is written over, or worked on further, by anyone else.
NeverOverAPerson == \A l \in live : ~l.theirs
\* Whatever else holds a write when it is judged holds the runner's too. A rule added after that holds the next write.
OtherRulesHold == \A l \in live : ~l.other
\* A version that waits for a person is not passed by a live one.
NotWhileOneWaits == \A l \in live : ~l.waiting
\* Not a rule. It breaks in the design, which shows that a program does change a proposed record live.
NeverWorksOnIt == ~(ask.step = "compared" /\ stage = "proposed" /\ ~theirs)
====
