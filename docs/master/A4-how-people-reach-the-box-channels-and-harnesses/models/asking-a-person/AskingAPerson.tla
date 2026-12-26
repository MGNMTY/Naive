--------------------------- MODULE AskingAPerson ---------------------------
(* One step needs a person to connect an account. Two harness windows may be open. A window may close at any time, a  *)
(* setting in the harness may answer in the person's place, and somebody else may get hold of the link.               *)
EXTENDS Naturals

CONSTANTS KEEPS,    \* the question is kept in the business, not only in the window that shows it
          LOOKS,    \* the step goes on when the account is connected, not when the harness says accept
          SAME,     \* the page lets in only the person the question is for
          MAILS,    \* a question nobody answered in its time is sent to the person by email
          ONCE      \* an answer to a question that is settled changes nothing

W == {1, 2}
VARIABLES up, shown, closes, question, picks, linked, mailed, account, step
vars == <<up, shown, closes, question, picks, linked, mailed, account, step>>

Init == up = {1} /\ shown = {} /\ closes = 0 /\ question = "open" /\ picks = 0 /\ linked = FALSE
        /\ mailed = FALSE /\ account = "none" /\ step = "waiting"

Show(w) == question = "open" /\ w \in up /\ w \notin shown /\ shown' = shown \cup {w}
           /\ UNCHANGED <<up, closes, question, picks, linked, mailed, account, step>>
(* The harness answers the form. It may be the person or a setting: Naive cannot tell. *)
Pick(w) == w \in shown /\ question # "lost" /\ (IF ONCE THEN picks = 0 ELSE picks < 2) /\ picks' = picks + 1 /\ shown' = shown \ {w}
           /\ UNCHANGED <<up, closes, question, linked, mailed, account, step>>
(* The harness says the link was accepted. Nothing has been signed in to yet. *)
Accept(w) == w \in up /\ question = "open" /\ picks > 0 /\ ~linked /\ linked' = TRUE
             /\ step' = (IF LOOKS THEN step ELSE "going")
             /\ UNCHANGED <<up, shown, closes, question, picks, mailed, account>>
(* Its time is up. Naive is never told that a window closed, so it cannot wait for that. *)
Mail == MAILS /\ question = "open" /\ ~mailed /\ mailed' = TRUE
        /\ UNCHANGED <<up, shown, closes, question, picks, linked, account, step>>
SignIn(who) == question = "open" /\ (linked \/ mailed) /\ account = "none" /\ (who = "person" \/ ~SAME) /\ account' = who
               /\ UNCHANGED <<up, shown, closes, question, picks, linked, mailed, step>>
GoOn == account # "none" /\ question = "open" /\ question' = "settled" /\ step' = "going"
        /\ UNCHANGED <<up, shown, closes, picks, linked, mailed, account>>
Close(w) == w \in up /\ closes < 2 /\ closes' = closes + 1 /\ up' = up \ {w} /\ shown' = shown \ {w}
            /\ question' = (IF KEEPS \/ up # {w} \/ question # "open" THEN question ELSE "lost")
            /\ UNCHANGED <<picks, linked, mailed, account, step>>
Open(w) == w \notin up /\ up' = up \cup {w}
           /\ UNCHANGED <<shown, closes, question, picks, linked, mailed, account, step>>
Rest == UNCHANGED vars

Next == (\E w \in W : Show(w) \/ Pick(w) \/ Accept(w) \/ Close(w) \/ Open(w)) \/ Mail
        \/ (\E who \in {"person", "stranger"} : SignIn(who)) \/ GoOn \/ Rest
(* The person answers what they can see. Nothing says they open a window again unasked. *)
Spec == Init /\ [][Next]_vars /\ WF_vars(Mail) /\ WF_vars(GoOn) /\ WF_vars(SignIn("person"))
        /\ \A w \in W : WF_vars(Show(w)) /\ WF_vars(Pick(w)) /\ WF_vars(Accept(w))

(* AP-2: a step goes on only when the account is really connected. *)
GoesOnWhenThere == step = "going" => account # "none"
(* AP-3: only the person the question is for connects their account. *)
OnlyThatPerson == account # "stranger"
(* AP-5: a question is answered once, however many windows show it. *)
AnsweredOnce == picks <= 1
(* AP-1, AP-4: the question reaches the person, whatever closes. *)
Reaches == <>(account = "person" \/ account = "stranger")
=============================================================================
