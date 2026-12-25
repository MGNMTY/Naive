---------------------------- MODULE FounderEmail ----------------------------
(* One guest is invited from the founder's own mailbox, and reminded once. The founder may edit the draft in the      *)
(* mailbox, answer by hand, or connect another account. The guest may say no at any time.                             *)
EXTENDS Naturals

CONSTANTS EXACT,    \* what is sent is compared with what was approved, right before it goes
          LOOKS,    \* the conversation is read right before anything is sent, the founder's own answers included
          SAMEBOX   \* a conversation stays in the account it was approved for

VARIABLES draft, approved, box, namedBox, sent, sentBox, guest, byHand, reminded, wrong
vars == <<draft, approved, box, namedBox, sent, sentBox, guest, byHand, reminded, wrong>>

(* draft and approved are versions of the words and the address. 0 is none. *)
Init == draft = 1 /\ approved = 0 /\ box = 1 /\ namedBox = 0 /\ sent = 0 /\ sentBox = 0
        /\ guest = "quiet" /\ byHand = FALSE /\ reminded = FALSE /\ wrong = "none"

Edit == sent = 0 /\ draft = 1 /\ draft' = 2
        /\ UNCHANGED <<approved, box, namedBox, sent, sentBox, guest, byHand, reminded, wrong>>
Approve == sent = 0 /\ approved # draft /\ approved' = draft /\ namedBox' = box
           /\ UNCHANGED <<draft, box, sent, sentBox, guest, byHand, reminded, wrong>>
Switch == box = 1 /\ box' = 2
          /\ UNCHANGED <<draft, approved, namedBox, sent, sentBox, guest, byHand, reminded, wrong>>
Free == guest = "quiet" /\ ~byHand
Send == sent = 0 /\ approved # 0 /\ (EXACT => approved = draft) /\ (SAMEBOX => box = namedBox) /\ (LOOKS => Free)
        /\ sent' = draft /\ sentBox' = box /\ wrong' = (IF Free THEN wrong ELSE "sent")
        /\ UNCHANGED <<draft, approved, box, namedBox, guest, byHand, reminded>>
Remind == sent # 0 /\ ~reminded /\ (SAMEBOX => box = sentBox) /\ (LOOKS => Free)
          /\ reminded' = TRUE /\ wrong' = (IF Free THEN wrong ELSE "reminded")
          /\ sentBox' = (IF box = sentBox THEN sentBox ELSE 0)
          /\ UNCHANGED <<draft, approved, box, namedBox, sent, guest, byHand>>
(* A no may come before the invitation too: the guest told another part of the business. *)
Guest(a) == guest = "quiet" /\ (a = "no" \/ sent # 0) /\ guest' = a
            /\ UNCHANGED <<draft, approved, box, namedBox, sent, sentBox, byHand, reminded, wrong>>
ByHand == ~byHand /\ byHand' = TRUE
          /\ UNCHANGED <<draft, approved, box, namedBox, sent, sentBox, guest, reminded, wrong>>
Rest == UNCHANGED vars
Next == Edit \/ Approve \/ Switch \/ Send \/ Remind \/ (\E a \in {"yes", "no"} : Guest(a)) \/ ByHand \/ Rest
Spec == Init /\ [][Next]_vars

(* EM-3: what the guest got is what the founder approved. *)
SentAsApproved == sent # 0 => sent = approved
(* EM-5: nothing goes to a guest who said no, who answered, or whom the founder wrote to by hand. *)
NothingAfterAnAnswer == wrong = "none"
(* EM-6: a conversation stays in the account it was approved for. *)
OneMailbox == sent # 0 => sentBox = namedBox
=============================================================================
