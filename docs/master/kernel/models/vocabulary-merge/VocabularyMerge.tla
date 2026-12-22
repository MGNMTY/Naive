---- MODULE VocabularyMerge ----
\* Two products, naive and daedalus, each offering one word, and one word both try to claim ("held").
\* An executable model enables and disables products; each enabled set gives a vocabulary; lines use words of the
\* vocabulary they were written under and carry its hash (here: the set itself).
\* STORE: a vocabulary is stored by its hash the first time a line carries it; else replay reads the current one.
\* PREFIX: a product may declare only words under its own prefix; else either may claim the shared word.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS STORE, PREFIX
VARIABLES enabled, lines, stored
vars == <<enabled, lines, stored>>
Products == {"naive", "daedalus"}
Offers(p) == IF p = "naive" THEN {"naive:held"} ELSE (IF PREFIX THEN {"daedalus:check"} ELSE {"daedalus:check", "naive:held"})
Owner(w) == IF w = "naive:held" THEN "naive" ELSE "daedalus"
Vocab(E) == UNION {Offers(p) : p \in E}
Init == enabled = {} /\ lines = <<>> /\ stored = {}
Enable(p) == p \notin enabled /\ enabled' = enabled \cup {p} /\ UNCHANGED <<lines, stored>>
Disable(p) == p \in enabled /\ enabled' = enabled \ {p} /\ UNCHANGED <<lines, stored>>
Write(w, p) == p \in enabled /\ w \in Offers(p) /\ Len(lines) < 3
  /\ lines' = Append(lines, [word |-> w, hash |-> enabled, by |-> p])
  /\ stored' = (IF STORE THEN stored \cup {enabled} ELSE stored)
  /\ UNCHANGED enabled
Next == (\E p \in Products : Enable(p) \/ Disable(p)) \/ (\E p \in Products, w \in Vocab(Products) : Write(w, p))
Stop == Len(lines) = 3 /\ UNCHANGED vars
Spec == Init /\ [][Next \/ Stop]_vars
\* Replay reads each line with the vocabulary stored under its hash, or, without a store, with today's.
ReadWith(l) == IF l.hash \in stored THEN Vocab(l.hash) ELSE Vocab(enabled)
Readable == \A i \in 1..Len(lines) : lines[i].word \in ReadWith(lines[i])
\* A word means one thing: only its owner's product ever writes it.
OneMeaning == \A i \in 1..Len(lines) : lines[i].by = Owner(lines[i].word)
====
