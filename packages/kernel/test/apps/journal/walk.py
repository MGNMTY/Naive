"""One person's walk through the journal, from an empty folder to a revoked grant, then every wrong turn.

    python3 packages/kernel/test/apps/journal/walk.py

The person's side is Python (nts.py), and the kernel's is a node process (serve.ts) that this file starts, kills and
starts again. No answer is taken from the call that gave it: `lines` reads the timeline's own files, and `node` asks
for the node again. The model's readings are written here by hand, because what a model says is NTS's business.
"""
import hashlib
import json
import random
import subprocess
import sys
import tempfile
import threading
from http.client import HTTPException
from pathlib import Path

sys.dont_write_bytecode = True
from cryptography.hazmat.primitives import serialization as pem  # noqa: E402
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey  # noqa: E402

from nts import SAFE, Door, Signer, ask, canonical, kept as provably_kept, number, sign  # noqa: E402

HERE = Path(__file__).parent
PUBLISHED = HERE.parents[2] / "published" / "envelope-vectors.json"
ada, ben, reader = Signer("ada", "act"), Signer("ben", "act"), Signer("reader", "draft")
stranger = Signer("ada", "act")  # ada's name over a key nobody here knows


class Host:
    """The kernel in a process of its own, over a folder that outlives it."""

    def __init__(self, folder: str) -> None:
        self.model, self.keys = Path(folder) / "model", Path(folder) / "keys"
        self.folder = self.model / "lines"
        self.start()
        # Whoever runs the host gives everyone this once, and nobody asks the door for it again.
        self.operator = self.receipts

    def start(self) -> None:
        known = json.dumps({s.actor: s.public for s in (ada, ben, reader)})
        self.process = subprocess.Popen(["node", str(HERE / "serve.ts"), str(self.model), str(self.keys), known], stdout=subprocess.PIPE, text=True)
        told = json.loads(self.process.stdout.readline())
        self.door, self.receipts = Door(told["url"]), pem.load_pem_public_key(told["receipts"].encode())

    def kill(self) -> None:
        self.process.kill()
        self.process.wait()

    def lines(self) -> list[dict]:
        """The timeline as its files hold it, each line checked against its own hash and the one before."""
        lines, prev = [json.loads(p.read_text()) for p in sorted(self.folder.glob("[0-9]*.json"))], None
        for line in lines:
            body = {k: v for k, v in line.items() if k != "hash"}
            assert line["prev"] == prev and hashlib.sha256(canonical(body).encode()).hexdigest() == line["hash"], f"line {line['seq']} is not chained"
            prev = line["hash"]
        return lines

    def node(self, node: str, who: Signer = ada) -> dict:
        return self.door.nodes(who).get(node, {"s": "absent", "seen": 0, "standing": "sound", "data": {}})


def whole(text: str) -> int | float:
    """A whole number as JavaScript reads it: past 2^53 it is a float."""
    return int(text) if abs(int(text)) <= SAFE else float(text)


def remake(vectors: dict, v: dict) -> dict:
    """A published envelope, made again from its act."""
    act = dict(v["act"])
    who = Signer(act.pop("actor"), act.pop("as"), Ed25519PrivateKey.from_private_bytes(bytes.fromhex(vectors["seed"])))
    return sign(who, act.pop("events", []), act.pop("source"), v["salts"], **act)


def told(answer: tuple[int, dict]) -> str:
    code, body = answer
    if code == 200:
        return f"line {body['seq']} {body['outcome']['_tag']}"
    return ": ".join(str(body[k]) for k in ("_tag", "rule", "message", "why", "node", "id") if k in body) or json.dumps(body)


# What the door over HTTP answers a refusal with, by its tag.
STATUS = {"Unasked": 400, "Unsigned": 401, "Refused": 422, "SubjectMoved": 409, "IdReused": 409}
failures = 0


def check(what: str, holds: bool) -> None:
    global failures
    failures += not holds
    print(f"   {'ok' if holds else 'FAILED'}: {what}")


with tempfile.TemporaryDirectory() as folder:
    host = Host(folder)

    def say(who: Signer, node: str, event: str, **fields: object) -> dict:
        """One act on what the signer just read, and the envelope they keep."""
        owner = ben if who is ben else ada
        envelope = sign(who, [ask(node, event, host.node(node, owner)["seen"], **fields)])
        came, now = told(host.door.send(envelope)), host.node(node, owner)
        print(f"{who.actor} {event} {node}\n   -> {came}. It is {now['s']}, {now['standing']}")
        return envelope

    def refused(what: str, envelope: object, tag: str, why: str = "") -> None:
        """A wrong turn: the door names it, and neither the timeline nor any node changes."""
        before = (len(host.lines()), host.door.nodes(ada), host.door.nodes(ben))
        code, body = host.door.send(envelope)
        print(f"{what}\n   -> {told((code, body))}")
        check(f"refused with {code}, and nothing changed", code == STATUS.get(body["_tag"]) and tag in (body["_tag"], body.get("rule")) and why in json.dumps(body, ensure_ascii=False) and (len(host.lines()), host.door.nodes(ada), host.door.nodes(ben)) == before)

    try:
        print("# The walk")
        entry, grant, r1, r2 = "entry/2026-12-23", "grant/evenings", "reading/1", "reading/2"
        read = {"owner": "ada", "entry": entry, "grant": grant}
        say(ada, entry, "start", words="I missed my sister today.")
        say(ada, entry, "write", words="Then I called her, though it was late.")
        check("the model reads nothing of hers before she lets it", host.door.nodes(reader) == {})
        say(ada, grant, "give", entries=[entry], to="reader")
        lent = host.door.nodes(reader)
        check("under the grant it reads that entry and nothing else, not even the grant", list(lent) == [entry] and len(lent[entry]["data"]["parts"]) == 2)
        say(reader, r1, "propose", **read, element="attachment", amplitude=0.8, quote="missed my sister")
        say(reader, r2, "propose", **read, element="will", amplitude=0.4, quote="I called her")
        say(ada, r1, "confirm")
        say(ada, r2, "decline")
        check("the confirmed reading is sound while its grant is live", host.node(r1)["standing"] == "sound")
        say(ada, grant, "revoke")
        check("the model reads nothing once she took the grant back", host.door.nodes(reader) == {})
        one = host.node(r1)
        check("the reading taken under it is impaired, and names the grant", one["s"] == "confirmed" and one["standing"] == "impaired" and one["causes"][0]["roots"] == [grant])
        check("the one she declined is over, so nothing reaches it", host.node(r2)["standing"] == "sound")
        check("the entry itself is untouched", host.node(entry)["standing"] == "sound" and len(host.node(entry)["data"]["parts"]) == 2)
        check("eight acts are eight lines, in order, each signed by who sent it", [(x["envelope"]["actor"], x["envelope"]["events"][0]["event"]) for x in host.lines()]
              == [("ada", "start"), ("ada", "write"), ("ada", "give"), ("reader", "propose"), ("reader", "propose"), ("ada", "confirm"), ("ada", "decline"), ("ada", "revoke")])

        print("# Wrong turns")
        say(ada, "entry/b", "start", words="Work was slow.")
        say(ben, "entry/ben", "start", words="Ben's own day.")
        say(ada, "grant/b", "give", entries=["entry/b"], to="reader")
        b = {"owner": "ada", "entry": "entry/b", "grant": "grant/b", "element": "will", "amplitude": 0.5}
        say(reader, "reading/b", "propose", **b, quote="work was slow")
        now = host.node("reading/b")["seen"]
        check("ben reads his own entry and nothing of hers", list(host.door.nodes(ben)) == ["entry/ben"])
        check("ada's name over another key reads nothing", host.door.look(stranger)[0] == 401)
        refused("somebody else's key over ada's name", sign(stranger, [ask("reading/b", "confirm", now)]), "Unsigned", "not theirs")
        refused("another person confirms it", sign(ben, [ask("reading/b", "confirm", now)]), "wrong-party", "only ada")
        refused("the model confirms its own reading", sign(reader, [ask("reading/b", "confirm", now)]), "wrong-party", "only ada")
        refused("the model signs as a person", sign(Signer("reader", "act", reader.key), [ask("reading/b", "confirm", now)]), "Unsigned")
        refused("another person's grant over ada's entry", sign(ben, [ask("grant/ben", "give", entries=["entry/b"], to="reader")]), "guard", "not an entry of ben")
        refused("a reading under the revoked grant", sign(reader, [ask("reading/late", "propose", **read, element="will", amplitude=0.4, quote="I called her")]), "guard", "no live grant")
        refused("a quote the entry does not hold", sign(reader, [ask("reading/late", "propose", **b, quote="work was quick")]), "guard", "not in the entry")
        refused("the model changes the quote it proposed", sign(reader, [ask("reading/b", "amend", now, quote="something else")]), "frozen")
        refused("ben makes himself its owner", sign(ben, [ask("reading/b", "amend", now, owner="ben")]), "frozen")
        refused("ben writes a note into her entry", sign(ben, [ask("entry/b", "revise", host.node("entry/b")["seen"], note="ben was here")]), "authority", "only whoever entry/b names at owner")
        refused("ben writes a note into her reading", sign(ben, [ask("reading/b", "amend", now, note="ben was here")]), "authority", "only whoever reading/b names at owner")
        refused("a confirm that carries another quote", sign(ada, [ask("reading/b", "confirm", now, quote="something else")]), "frozen")
        refused("a strength in words", sign(reader, [ask("reading/late", "propose", **{**b, "amplitude": "strong"}, quote="work was slow")]), "no-event", "cannot read this")
        refused("an entry with no words", sign(ada, [ask("entry/c", "start")]), "no-event", "cannot read this")
        refused("a stale read", sign(ada, [ask("reading/b", "confirm", now - 1)]), "SubjectMoved")
        altered = sign(ada, [ask("entry/c", "start", words="as signed")])
        altered["payload"] = altered["payload"].replace("as signed", "as altered")
        refused("a payload altered after signing", altered, "Unsigned", "not what was signed")
        moved = {**sign(ada, [ask("reading/b", "confirm", now)]), "entryclass": "draft"}
        refused("a signed field altered after signing", moved, "Unsigned")
        refused("a local time and not an instant", sign(ada, [ask("entry/c", "start", words="x")], time="2026-12-23T10:00:00+01:00"), "Unasked", "an instant is written")

        confirmed = say(ada, "reading/b", "confirm")
        count = len(host.lines())
        again = [host.door.send(confirmed) for _ in range(2)]
        check("the same envelope twice more has the same answer and adds no line", [a[1]["seq"] for a in again] == [count, count] and len(host.lines()) == count)
        check("the receipt proves that this act was kept, under the operator's key alone", provably_kept(confirmed, again[0][1], host.operator) and not provably_kept(confirmed, again[0][1], ben.key.public_key()))
        other = sign(ada, [ask("entry/b", "write", host.node("entry/b")["seen"], words="And slower still.")])
        check("and proves nothing of another act, or of another outcome", not provably_kept(other, again[0][1], host.operator) and not provably_kept(confirmed, {**again[0][1], "outcome": {"_tag": "held"}}, host.operator))
        refused("the same id over other bytes", sign(ada, [ask("entry/c", "start", words="x")], id=confirmed["id"]), "IdReused")
        say(ada, "grant/b", "revoke")
        say(ada, "reading/b", "keep")
        check("a reading ada keeps is hers, so the revoked grant no longer reaches it", host.node("reading/b")["standing"] == "sound")
        say(ada, r1, "remove")

        print("# What Python writes, the kernel reads")
        vectors = json.loads(PUBLISHED.read_text(), parse_int=whole)
        for v in vectors["vectors"]:
            check(f"the published envelope for {v['name']}, made again to its signature", remake(vectors, v) == v["envelope"])
        words = 'Ça m\'a manqué. 妹に電話した 📞 "quoted" \\ back\u2028slash\ttab \x7f \x01 e\u0301'
        node = "entry/été-📞-e\u0301"
        say(ada, node, "start", words=words)
        check("the words come back letter for letter", host.node(node)["data"]["parts"] == [words])
        say(ada, "grant/été", "give", entries=[node], to="reader")
        for i, x in enumerate([1.0, 0.0, -0.0, 1e-7, 0.1 + 0.2, 1]):
            sent = {"owner": "ada", "entry": node, "grant": "grant/été", "element": "will", "amplitude": x, "quote": "MANQUÉ. 妹に"}
            host.door.send(sign(reader, [ask(f"reading/n{i}", "propose", **sent)]))
            check(f"{x!r} is written {number(x)} and reads back as the same number", host.node(f"reading/n{i}")["data"].get("amplitude") == x)
        refused("an amplitude of 1e21", sign(reader, [ask("reading/late", "propose", **{**b, "grant": "grant/été", "entry": node, "amplitude": 1e21}, quote="manqué")]), "guard", "between 0 and 1")
        host.door.send(sign(ada, [ask(node, "write", float(host.node(node)["seen"]), words="seen as a float")]))
        check("a `seen` of 1.0 is signed as 1", len(host.node(node)["data"]["parts"]) == 2)
        for bad in (2**53, float("nan"), float("inf")):
            try:
                number(bad)
                check(f"{bad} is not sent", False)
            except ValueError as e:
                check(f"{bad} is not sent: {e}", True)

        # The door checks a signature over JavaScript's bytes, so each envelope it does not call unsigned had the same ones.
        dice, alphabet = random.Random(7), [chr(c) for c in (*range(0, 0x30), 0x5C, 0x7F, 0x85, 0xA0, 0xE9, 0x301, 0x2028, 0x2029, 0xD7FF, 0xE000, 0xFEFF, 0xFFFD, 0xFFFF, 0x10000, 0x1F4DE, 0x10FFFF)]
        odd = 0
        for _ in range(300):
            text = "".join(dice.choices(alphabet, k=12))
            odd += host.door.send(sign(ada, [ask(f"nothing/{text}", text, 0, **{text: text})], traceparent=text))[1].get("rule") != "unknown-kind"
        check("300 envelopes of odd letters in the node, the event and the trace all verify", odd == 0)
        doubles = [dice.choice([-1, 1]) * dice.random() * 10.0 ** dice.randint(-30, 30) for _ in range(2000)] + [float(10**n) for n in range(25)] + [10.0**-n for n in range(12)] + [123456789012345683968.0, 5e-324, 1.7976931348623157e308, 1e16 + 2, 0.000001]
        script = "let s='';process.stdin.on('data',(c)=>s+=c).on('end',()=>console.log(JSON.stringify(s.split(' ').map((x)=>JSON.stringify(Number(x))))))"
        theirs = json.loads(subprocess.run(["node", "-e", script], input=" ".join(map(repr, doubles)), capture_output=True, text=True, check=True).stdout)
        check(f"{len(doubles)} numbers are written as JavaScript writes them", theirs == [number(x) for x in doubles])

        print("# The process dies between two acts")
        say(ada, "entry/d", "start", words="before")
        kept = sign(ada, [ask("entry/d", "write", host.node("entry/d")["seen"], words="after")])
        before = host.door.nodes(ada)
        host.kill()
        (host.folder / ".half-written").write_text("{")
        host.start()
        check("every node is as it was", host.door.nodes(ada) == before)
        print(f"   ada's next act, signed before the crash -> {told(host.door.send(kept))}")
        check("it lands on what she had read", host.node("entry/d")["data"]["parts"] == ["before", "after"])
        # The answer is lost: the line landed, and the client heard nothing before the process died.
        host.kill()
        host.start()
        count = len(host.lines())
        answer = host.door.send(kept)
        check("sent again after a crash that lost the answer, it is answered and not done twice", answer[0] == 200 and answer[1]["seq"] == count == len(host.lines()))
        check("and its receipt holds, though the process that did it is gone", provably_kept(kept, answer[1], host.operator))
        # Killed a little later each time, until the process has died on both sides of the write.
        found: dict[bool, int] = {False: 0, True: 0}
        for ms in range(0, 200, 3):
            envelope = sign(ada, [ask("entry/d", "write", host.node("entry/d")["seen"], words=f"while it dies {ms}")])
            killer = threading.Timer(ms / 1000, host.process.kill)
            killer.start()
            try:
                host.door.send(envelope)
            except (OSError, HTTPException):
                pass
            killer.join()
            host.process.wait()
            host.start()
            found[any(x["envelope"]["id"] == envelope["id"] for x in host.lines())] += 1
            host.door.send(envelope)
            if sum(x["envelope"]["id"] == envelope["id"] for x in host.lines()) != 1:
                check(f"killed after {ms} ms and sent again, it is on the timeline once", False)
            if all(found.values()):
                break
        check(f"killed {found[False]} times before the line landed and {found[True]} after, and sent again, each is on the timeline once", all(found.values()))

        print("# Ada is erased")
        def on_disk() -> str:
            return "".join(p.read_text() for p in host.model.rglob("*") if p.is_file())
        hers = ("sister", "Work was slow", "while it dies")
        check("her words are in no file, and she still reads them", not any(w in on_disk() for w in hers) and "sister" in json.dumps(host.door.nodes(ada)))
        refused("ben asks for it", sign(ben, [ask("erasure/ada", "erase")]), "authority", "only ada")
        refused("the model asks for it", sign(reader, [ask("erasure/ada", "erase")]), "person-originates")
        bens, waiting = host.door.nodes(ben), sign(ada, [ask("entry/b", "write", host.node("entry/b")["seen"], words="And slower still.")])
        tombstone = sign(ada, [ask("erasure/ada", "erase")])
        print(f"ada erase erasure/ada\n   -> {told(host.door.send(tombstone))}")
        for process in ("the process that did it", "one started since"):
            check(f"{process} gives her words to nobody", all(set(host.door.nodes(who)) <= {"erasure/ada"} for who in (ada, reader)) and host.door.look(stranger)[0] == 401 and host.door.nodes(ben) == bens)
            host.kill()
            host.start()
        refused("an act she signed before, sent after", waiting, "erased")
        refused("a new entry of hers", sign(ada, [ask("entry/new", "start", words="my sister")]), "erased")
        check("the receipts she kept still hold, and so does the chain", provably_kept(confirmed, again[0][1], host.operator) and provably_kept(kept, answer[1], host.operator))
        check("the same erasure sent again is answered and not done twice", host.door.send(tombstone)[1]["seq"] == len(host.lines()))
        check("one key is left, which is ben's", len(list(host.keys.glob("*.key"))) == 1 and not any(w in on_disk() for w in hers))
        print(f"{len(host.lines())} lines, chained, and {failures} failures")
    finally:
        host.kill()
sys.exit(failures > 0)
