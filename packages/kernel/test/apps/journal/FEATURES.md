# The journal: what it uses of the kernel

NTS keeps a person's journal. A model proposes readings of an entry under a grant, the person confirms or declines each, and revoking the grant reaches what was taken under it. NTS is written in Python and stays in Python ([EE-512](../../../../../docs/decisions/EE-512.json)), so [`kinds.ts`](./kinds.ts) runs in the kernel, [`serve.ts`](./serve.ts) is the door over HTTP, and [`nts.py`](./nts.py) signs and sends.

Run everything, from any folder. It needs Python with `cryptography`, and Node:

```sh
python3 packages/kernel/test/apps/journal/walk.py
```

It prints each act, each answer and each check, and exits 1 when a check fails. It reads the answers back from the timeline's files and never from the call. Every "what proves it" below is a part of that run.

## Kinds: `NodeKind`, guards, `by`, `sets`, `parse`

- **What is it?** What an entry, a grant and a reading are, how each moves, and who may move it.
- **How does the app reach it?** `NTS` in `kinds.ts` is a product, [`app.ts`](./app.ts) hands it over, and `serve.ts` starts it on a folder.
- **How do I run it?** The walk, "The walk" and "Wrong turns".
- **What proves it works?** Another person and the model are both refused a confirm, a quote the entry lacks is refused, and after each refusal no line and no node has changed.
- **What goes wrong?** A kind that names no `keepers` lets any person write a field no event has in `sets`. The three kinds name their owner. A rule by `party` asks only for the name: an agent whose host lets it sign as `ada` passes it.

## Edges: `producer`

- **What is it?** A reading `derives` from its entry and its grant, so what happens to the grant reaches the reading.
- **How does the app reach it?** `produces` on the kind. Nothing is sent.
- **How do I run it?** The walk, at `ada revoke grant/evenings`.
- **What proves it works?** The confirmed reading goes from `sound` to `impaired` and names the grant as the cause. The entry and the declined reading stay `sound`.
- **What goes wrong?** The reading does not move: it stays `confirmed` with a cause. A reader that shows only the state shows a reading whose grant is gone. The person then keeps or removes it.

## Signing in another language

- **What is it?** Ed25519 over the envelope as canonical JSON, with each event's change under a salted digest.
- **How does the app reach it?** `sign` in `nts.py`. `canonical` there writes the bytes `signedBytes` writes.
- **How do I run it?** The walk, "What Python writes, the kernel reads".
- **What proves it works?** Python makes each of the kernel's [published envelopes](../../../published/envelope-vectors.json) again from its act, down to the signature. 300 envelopes of odd letters verify at the door, and 2,042 numbers are written as JavaScript writes them, `1.0` as `1` and `1e21` as `1e+21`.
- **What goes wrong?** `json.dumps` alone writes `1.0`, escapes letters and orders keys another way, and the door says "the signature is not theirs". A whole number past 2^53 would change on the way, so the client refuses it. A time with an offset or microseconds is refused: Python's `isoformat()` writes both.

## The door: `act`

- **What is it?** The one way to change anything. It answers with the line and a signed receipt, or a refusal by its tag.
- **How does the app reach it?** `POST /act` with a signed envelope, on the address `serve.ts` prints. The kernel's `serve` is that door, and `serve.ts` adds nothing to it.
- **How do I run it?** The walk, "Wrong turns".
- **What proves it works?** The same envelope three times is one line and one answer, the same id over other bytes is `IdReused`, a stale read is `SubjectMoved`, and a payload altered after signing is `Unsigned`.
- **What goes wrong?** A client that lost the answer must send the envelope it kept. A new one with the same words is a new act.

## Receipts

- **What is it?** The model's signature that it keeps this act, with this outcome, at this place. It holds the line beside the envelope, so whoever sent the envelope can hash the two together.
- **How does the app reach it?** `kept` in `nts.py`, given the envelope it sent, the answer and the model's public key, which `serve.ts` prints when it starts. In TypeScript that is `provesKept`, and `receiptKey` gives the key.
- **How do I run it?** The walk, "Wrong turns" and "The process dies between two acts".
- **What proves it works?** The receipt holds for its own act and for no other act, outcome or key, and it holds after the process that gave it is gone.
- **What goes wrong?** A client that asks the model for its key each time trusts whoever answers. It gets the key once, from whoever runs the host.

## Reading: `look` and `visibility`

- **What is it?** Every node the reader may read, as the door would judge it now, with what reaches it and the `seen` to sign with.
- **How does the app reach it?** `visibility` on each kind says who. `GET /look`, signed as RFC 9421 says, which is `Door.look(who)` in `nts.py`. The door proves the reader and hands them to `look`.
- **How do I run it?** The walk reads after every act.
- **What proves it works?** The model reads nothing before the grant, one entry under it and nothing once it is revoked. Ben reads none of ada's nodes, and ada's name over another key is answered 401. After a restart every node is as before, from nothing but the files.
- **And yesterday?** `look(reader, { known })` gives the journal as it stood. In [`as-of-test.ts`](../as-of-test.ts) the model reads an entry of yesterday only while the grant is live, and nothing from before it was given. Over HTTP it is `/look?known=`.
- **What goes wrong?** In one process the kernel takes the caller's word for who reads, so a host with a door of its own that proves nobody shows a journal to whoever asks. What a model read under a grant it has read: revoking stops the next read.

## Lines in a folder: `filesTimeline`

- **What is it?** The timeline as one file per line, each chained to the one before.
- **How does the app reach it?** `start(journal, folder({ dir, keys, signers }))` in `serve.ts`, with the keys below.
- **How do I run it?** The walk, "The process dies between two acts".
- **What proves it works?** Killed before the write and after it, and sent the same envelope again, the act is there once. Python checks every hash in the chain itself.
- **What goes wrong?** What is not in a payload is in the open: who signed, which node, which event and when.

## Erasing a person: `about`, the keyring and `erase`

- **What is it?** What a person's nodes say is sealed under a key of their own, and the act `erase` on `erasure/<person>` destroys it. Their lines stay, and every signature, receipt and hash still holds.
- **How does the app reach it?** `about: { person: "owner" }` on each kind, and `keys` in `folder`, a folder of its own that may not lie inside `dir`. A client signs as before.
- **How do I run it?** `node packages/kernel/test/apps/journal/erasure-test.ts`, and the walk, "Ada is erased".
- **What proves it works?** Once ada is erased no reader, history, waiting draft or run says her words, and neither do the bytes of the folder nor any key left. Ben's journal reads as before, and an old copy of the lines gives nothing.
- **What goes wrong?** A backup that holds the keys brings her words back, so the keys' folder is never backed up with history. Ada's words in a node about ben are ben's, and stay.
