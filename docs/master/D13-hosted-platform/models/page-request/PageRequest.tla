---- MODULE PageRequest ----
\* One request at the passkey page (D13; packages/hosted/src/accounts/accounts.ts): a command line asks, a page answers, the
\* command line collects. Its person is "own". "thief" is somebody else who learns what LEARNS says and is as fast as they like.
\* The account has a passkey of its person's already, or none yet. Each .cfg but design*.cfg leaves one rule out.
EXTENDS Naturals, Sequences
CONSTANTS
  LEARNS,    \* what the thief sees: "address" (a program on the computer reads it) or "both" (the code on the screen too)
  HAS,       \* the account has a passkey already
  TYPED,     \* the page opens only with the code that the command line shows
  ASKS,      \* a passkey that was made on the page waits until the person at the command line says that it is theirs
  HOLDSONCE  \* the first answer closes the page, and a session is handed out once
Who == {"own", "thief"}
VARIABLES state, made, touched, counts, sessions
vars == <<state, made, touched, counts, sessions>>
Init == state = "asked" /\ made = "none" /\ touched = "none" /\ counts = (IF HAS THEN {"own"} ELSE {}) /\ sessions = <<>>

Opens(w) == w = "own" \/ LEARNS = "both" \/ ~TYPED
Make(w) == state = "asked" /\ counts = {} /\ Opens(w) /\ made = "none" /\ made' = w /\ UNCHANGED <<state, touched, counts, sessions>>
\* A passkey that counts answers, or the one that was just made. With a new one the request goes on to the command line.
Touch(w) == state \in (IF HOLDSONCE THEN {"asked"} ELSE {"asked", "approved"}) /\ Opens(w) /\ (w \in counts \/ made = w)
  /\ touched' = w /\ state' = (IF made = "none" \/ ~ASKS THEN "approved" ELSE "waits")
  /\ counts' = (IF made # "none" /\ ~ASKS THEN counts \cup {made} ELSE counts) /\ UNCHANGED <<made, sessions>>
Yes == state = "waits" /\ made = "own" /\ counts' = counts \cup {made} /\ state' = "approved" /\ UNCHANGED <<made, touched, sessions>>
No == state = "waits" /\ made' = "none" /\ state' = "denied" /\ UNCHANGED <<touched, counts, sessions>>
NotMe(w) == state = "asked" /\ Opens(w) /\ state' = "denied" /\ made' = "none" /\ UNCHANGED <<touched, counts, sessions>>
Collect == state = "approved" /\ Len(sessions) < 2 /\ sessions' = Append(sessions, touched) /\ state' = (IF HOLDSONCE THEN "collected" ELSE state) /\ UNCHANGED <<made, touched, counts>>
End == state \in {"asked", "waits"} /\ state' = "ended" /\ made' = "none" /\ UNCHANGED <<touched, counts, sessions>>
Next == (\E w \in Who : Make(w) \/ Touch(w) \/ NotMe(w)) \/ Yes \/ No \/ Collect \/ End
Spec == Init /\ [][Next]_vars

\* Rules
OnlyTheirs == "thief" \notin counts /\ \A i \in DOMAIN sessions : sessions[i] = "own"
OneSession == Len(sessions) <= 1
\* The address alone does nothing at all, not even close the page.
AddressIsNothing == LEARNS = "address" => made # "thief" /\ touched # "thief"
====
