----------------------------- MODULE GapReading -----------------------------
\* The gaps on one accepted part, as the gap kind runs them at the kernel's door (EE-269, EE-300, EE-525). A reading
\* names what it read, and the door compares the part's words with the evidence itself. A person answers a question
\* once, on what the gap says then. A gap that ends with a changed target is followed by another only on new words.
\*
\* Four guards are constants so a config can drop one: Compare holds a reading to what the nodes say; NewWords keeps a
\* second gap off the words a person already decided on; Current refuses a choice on a gap whose part or evidence moved;
\* AsksAgain makes a gap that opens again ask a new question.
EXTENDS Naturals
CONSTANTS Compare, NewWords, Current, AsksAgain, Gaps, Questions
Values == {1, 2}
Live == {"met", "open", "changing"}

VARIABLES words, fact, gap, question, bad
vars == <<words, fact, gap, question, bad>>
Unread == [s |-> "unread", w |-> 0, f |-> 0, q |-> 0]
Init == /\ words = 1 /\ fact \in Values /\ gap = [g \in Gaps |-> Unread]
        /\ question = [q \in Questions |-> "none"] /\ bad = {}

\* A person changes what the part says, or a record the reading read moves.
Reword == words' = 3 - words /\ UNCHANGED <<fact, gap, question, bad>>
Move == fact' = 3 - fact /\ UNCHANGED <<words, gap, question, bad>>
File(q) == question[q] = "none" /\ question' = [question EXCEPT ![q] = "open"] /\ UNCHANGED <<words, fact, gap, bad>>
Answer(q, a) == question[q] = "open" /\ question' = [question EXCEPT ![q] = a] /\ UNCHANGED <<words, fact, gap, bad>>

\* The evidence reader's reading, matching or not. Its first one starts a gap.
MayRead(g) == \/ gap[g].s \in Live
              \/ /\ gap[g].s = "unread" /\ \A h \in Gaps : gap[h].s \notin Live
                 /\ NewWords => \A h \in Gaps : gap[h].s = "changed" => gap[h].w # words
Again(g) == IF gap[g].s = "unread" /\ \E h \in Gaps : gap[h].s = "changed" /\ gap[h].w = words THEN {"same-words"} ELSE {}
Matches(g) == /\ MayRead(g) /\ gap[g].s # "open" /\ (Compare => words = fact)
              /\ gap' = [gap EXCEPT ![g] = [s |-> "met", w |-> words, f |-> fact, q |-> IF AsksAgain THEN 0 ELSE gap[g].q]]
              /\ bad' = bad \cup Again(g) \cup (IF words = fact THEN {} ELSE {"claimed"})
              /\ UNCHANGED <<words, fact, question>>
Free(q) == question[q] = "open" /\ \A h \in Gaps : gap[h].q # q
Differs(g, q) == /\ MayRead(g) /\ (Compare => words # fact)
                 /\ q = gap[g].q \/ (gap[g].q = 0 /\ q # 0 /\ Free(q))
                 /\ gap' = [gap EXCEPT ![g] = [s |-> IF gap[g].s = "changing" THEN "changing" ELSE "open", w |-> words, f |-> fact, q |-> q]]
                 /\ bad' = bad \cup Again(g) \cup (IF words # fact THEN {} ELSE {"claimed"})
                           \cup (IF gap[g].s = "met" /\ q # 0 /\ question[q] # "open" THEN {"old-answer"} ELSE {})
                 /\ UNCHANGED <<words, fact, question>>
\* A person's choice, read off the question the gap asks.
Choose(g) == /\ gap[g].s = "open" /\ gap[g].q # 0 /\ question[gap[g].q] \in {"thing", "target"}
             /\ Current => (gap[g].w = words /\ gap[g].f = fact)
             /\ gap' = [gap EXCEPT ![g].s = IF question[gap[g].q] = "thing" THEN "changing" ELSE "changed"]
             /\ bad' = bad \cup (IF gap[g].w = words /\ gap[g].f = fact THEN {} ELSE {"stale"})
             /\ UNCHANGED <<words, fact, question>>

Next == \/ Reword \/ Move \/ \E q \in Questions : File(q) \/ Answer(q, "thing") \/ Answer(q, "target")
        \/ \E g \in Gaps : Matches(g) \/ Choose(g) \/ \E q \in Questions \cup {0} : Differs(g, q)
Spec == Init /\ [][Next]_vars

\* Rules
\* A gap says met or open only because the business's nodes did when it was read.
ReadAsItWas == "claimed" \notin bad
\* No gap starts on words a person already changed the target away from.
OneDecisionPerWords == "same-words" \notin bad
\* A person's choice acts on what the gap says now.
ChosenOnWhatIs == "stale" \notin bad
\* An answer is about the time the gap opened, and never the next.
AnsweredThisTime == "old-answer" \notin bad
\* A part has one gap under way.
OneGapAtATime == \A g, h \in Gaps : g # h => ~(gap[g].s \in Live /\ gap[h].s \in Live)
=============================================================================
