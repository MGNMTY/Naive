---- MODULE FolderImport ----
\* A business folder (records at rest that fit the conventions) uploaded once to the
\* hosted Naive platform. Import replays each record through its kind's machine.
\* One record stands for all: its kind has states draft and approved, and approved
\* is person-only. The folder may claim "bogus", a state the kind does not have.
CONSTANTS GuardSigned,  \* a person-only state enters as a proposal until a person signs
          CheckLegal,   \* replay refuses a state the kind cannot reach
          OneWay        \* after upload the box is the source; a re-upload never overwrites box writes
VARIABLES box, folder, rec, signed, boxWrote, lost
vars == <<box, folder, rec, signed, boxWrote, lost>>

Claims == {"draft", "approved", "bogus"}
Init == /\ box = "none" /\ folder = "draft" /\ rec = "absent"
        /\ signed = FALSE /\ boxWrote = FALSE /\ lost = FALSE

\* a person or agent edits the folder (allowed at any time; after upload it is only a snapshot)
EditFolder == \E c \in Claims : folder' = c /\ UNCHANGED <<box, rec, signed, boxWrote, lost>>
\* the founding person uploads the folder: the box is provisioned and import starts
Upload == box = "none" /\ box' = "importing" /\ UNCHANGED <<folder, rec, signed, boxWrote, lost>>
\* replay: refuse an illegal state (the box is not founded), else enter the record
Replay == /\ box = "importing"
          /\ IF folder = "bogus" /\ CheckLegal
               THEN box' = "none" /\ UNCHANGED rec
               ELSE /\ box' = "active"
                    /\ rec' = IF folder = "approved" /\ GuardSigned THEN "proposed" ELSE folder
          /\ UNCHANGED <<folder, signed, boxWrote, lost>>
\* the person signs the proposal inside the box
Sign == rec = "proposed" /\ rec' = "approved" /\ signed' = TRUE /\ UNCHANGED <<box, folder, boxWrote, lost>>
\* work happens in the box after upload
BoxWrite == box = "active" /\ boxWrote' = TRUE /\ UNCHANGED <<box, folder, rec, signed, lost>>
\* a second upload of the folder
ReUpload == /\ box = "active"
            /\ IF OneWay /\ boxWrote
                 THEN UNCHANGED vars   \* conflict: refused, the person is shown the differences
                 ELSE /\ rec' = IF folder = "approved" /\ GuardSigned THEN "proposed"
                                ELSE IF folder = "bogus" /\ CheckLegal THEN rec ELSE folder
                      /\ lost' = (lost \/ boxWrote)
                      /\ UNCHANGED <<box, folder, signed, boxWrote>>
Done == box = "active" /\ UNCHANGED vars

Next == EditFolder \/ Upload \/ Replay \/ Sign \/ BoxWrite \/ ReUpload \/ Done
Spec == Init /\ [][Next]_vars

ApprovedIsSigned == rec = "approved" => signed
NoIllegalState == rec /= "bogus"
NoLostBoxWrite == ~lost
NoRecordWithoutBox == rec /= "absent" => box = "active"
====
