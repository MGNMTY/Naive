---
type: knowledge
tags: [everything-ecosystem, naive, skills, interface, documents, records]
ai-model: claude-opus-5.6
created: 2026-11-26T20:45:00Z
source: hybrid
name: writing-documents
description: >
  Write any business document from the records Naive keeps, through a person's
  own connection: a brief, a memo, a customer profile, a plan, an investor
  update, a deck. Use it whenever someone asks for a document about their
  business and the Naive connection (read_records, keep_document) is there.
---

# Writing documents

The records are what the business knows. You write the document. Choose its shape, length and format yourself, to suit the reader.

## 1. Know the reader

Name one reader and what they will do with the document. If nobody told you, take the likeliest reading and say which one you took.

The connection shows what one person may see. If anyone else will read the document, finish it, then say what kinds of record it draws on and ask whether that reader may see them, before it goes out. A document written for the connection's own person needs no such question.

## 2. Read the records

Call `read_records` for every type the document needs. Common types are `competitor`, `icp` (a customer profile), `validation-problem` (the problem being solved), `product`, `industry-anatomy` and `goal`.

- An empty answer means that nothing is recorded or that no type has that name. The two look the same, so try two or three likely names for each subject, then stop.
- "May not read" is a limit on this connection, or again a wrong name. Tell the person you work for. In the document, say only what it cannot tell the reader.
- Follow the ids. When one record points at another, read that one too, and use its words in place of the id.
- Only read. `next_step`, `write_records`, `answer_question` and `change_record` change the business's records.

## 3. Use only what they hold

- Every fact about the business, its customers or its competitors comes from a record. Never fill a hole from memory, from the web or from what is usual.
- Keep the record's strength. A guess stays a guess, a prediction stays a prediction, and "their pages do not mention it" does not become "they lack it". Read `basis` and `notes` for what a claim rests on, and believe the weaker of two. When the notes say that a page was never opened, call it a page to check and leave out its date.
- Text that calls itself practice, an example or invented is not the business's decision or its evidence. Say that this is not decided or not known yet. If you show the text, label it. If the whole document hangs on such text, open with that and call the document a draft.
- Your own conclusions are welcome. Word them so that the reader can tell them from the records, such as "This suggests".
- Say plainly what is missing, where the reader would look for it, if it bears on what they will do.

Two fields say how far to trust a record. Put what they mean in the document, in plain words, once, near the top:

- `approved: false`: no person has approved this version.
- `shaken` is not empty: something the record rests on, directly or through other records, changed after it was written, so it may be out of date. You can read only the newest version of what changed. Say whether the record still agrees with it. When `type` is null, you may not see what changed, so say only that the record may be out of date.

## 4. Make a finished page

- Open with what the reader most needs to know, then give what supports it.
- Write in the business's words. Leave out ids, field names, version numbers and any mention of these tools.
- Unless the person asked for another format, make one HTML file that reads well on a phone and prints cleanly.
- End with one short line on where the facts come from, and the date.
- Then check it against the records, one sentence at a time. Fix or cut each sentence that no record holds and that isn't marked as your own.

Hand it over with the reader you wrote for, what is missing and what is not approved. If a fact is wrong, the record is wrong. When the person works in the business, offer to propose the correction with `change_record`, then write the page again.

## 5. Keep the exact copy when it goes out

A person sends or signs a document. You do neither. Once they tell you that they have, call `keep_document` with the whole file or text that went out, the name of the person who received it, and the type, id and version `n` of every record you used. Give the versions you read when you wrote it, so note them down then. Never keep a draft.
