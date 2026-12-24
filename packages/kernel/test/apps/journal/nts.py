"""A client of the kernel's door in Python: it signs envelopes, sends them, and reads the nodes back.

The machine runs only in TypeScript (EE-512), so nothing here judges anything. What this file owns is the bytes: a
signature and a digest hold only when both languages write the same JSON, which `canonical` does.
"""
from __future__ import annotations

import base64
import hashlib
import json
import math
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from decimal import Decimal

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

SAFE = 2**53 - 1


def number(x: int | float) -> str:
    """A number as JavaScript writes it: 1.0 is `1`, 1e16 is `10000000000000000`, 1e21 is `1e+21`, 1e-7 is `1e-7`."""
    if isinstance(x, int):
        if abs(x) > SAFE:
            raise ValueError(f"{x} does not survive a reader in JavaScript: send it as text")
        return str(x)
    if not math.isfinite(x):
        raise ValueError(f"{x} is not JSON")
    if x == 0:
        return "0"
    # Both languages print the fewest digits that read back as the same float. Only where the point goes differs.
    sign, digits, exponent = Decimal(repr(x)).normalize().as_tuple()
    d, n = "".join(map(str, digits)), len(digits) + int(exponent)
    if len(d) <= n <= 21:
        text = d + "0" * (n - len(d))
    elif 0 < n <= 21:
        text = f"{d[:n]}.{d[n:]}"
    elif -6 < n <= 0:
        text = f"0.{'0' * -n}{d}"
    else:
        text = f"{d[0]}{'.' + d[1:] if len(d) > 1 else ''}e{'+' if n > 0 else '-'}{abs(n - 1)}"
    return "-" * sign + text


def canonical(x: object) -> str:
    """The bytes the kernel's `signedBytes` writes: keys sorted as UTF-16, no spaces, and text left as it is."""
    if x is None or isinstance(x, (bool, str)):
        return json.dumps(x, ensure_ascii=False)
    if isinstance(x, (int, float)):
        return number(x)
    if isinstance(x, (list, tuple)):
        return f"[{','.join(map(canonical, x))}]"
    if isinstance(x, dict):
        return f"{{{','.join(f'{canonical(k)}:{canonical(x[k])}' for k in sorted(x, key=lambda k: k.encode('utf-16-be')))}}}"
    raise TypeError(f"{type(x).__name__} is not JSON")


def sha(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def instant() -> str:
    """Now, as the kernel writes it."""
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


@dataclass
class Signer:
    """Who signs, and as what: a person acts (`act`), a model drafts (`draft`)."""

    actor: str
    entryclass: str
    key: Ed25519PrivateKey = field(default_factory=Ed25519PrivateKey.generate)

    @property
    def public(self) -> dict:
        pem = self.key.public_key().public_bytes(Encoding.PEM, PublicFormat.SubjectPublicKeyInfo).decode()
        return {"as": self.entryclass, "publicKey": pem}


def ask(node: str, event: str, seen: int = 0, **fields: object) -> dict:
    """One event asked of one node. `seen` is the node's `seen` from the read it was decided on."""
    return {"node": node, "event": event, "seen": seen, "set": fields}


def sign(who: Signer, asks: list[dict], source: str = "journal", salts: list[str] | None = None, **over: object) -> dict:
    """The signed envelope. `over` names any other signed field, such as `id` or `accepts`. Leave `salts` out but to
    make a published envelope again."""
    # Each event's change goes under a salt of its own, and only the digest of the digests is signed.
    salts = salts or [str(uuid.uuid4()) for _ in asks]
    parts = [{"salt": salt, "text": canonical({"set": a.get("set", {}), "removed": a.get("removed", [])})} for salt, a in zip(salts, asks, strict=True)]
    digests = [sha(canonical([p["salt"], p["text"]])) for p in parts]
    envelope = {
        "id": str(uuid.uuid4()), "source": source, "actor": who.actor, "entryclass": who.entryclass,
        "time": instant(),
        "events": [{"node": a["node"], "kind": a["node"].split("/")[0], "event": a["event"], "seen": a.get("seen", 0), "override": a.get("override")} for a in asks],
        "accepts": None, "declines": None, "payloadDigest": sha(canonical(digests)), "traceparent": None, **over,
    }
    signature = base64.b64encode(who.key.sign(canonical(envelope).encode())).decode()
    return {**envelope, "payload": canonical({"digests": digests, "parts": parts}), "signature": signature}


def kept(envelope: dict, answer: dict, key: Ed25519PublicKey) -> bool:
    """Whether the model whose key this is keeps this very envelope, with this outcome, at this place."""
    receipt, seq = answer["receipt"], answer["seq"]
    beside, signed = receipt["beside"], receipt["signed"]["checkpoint"]
    if not (beside["seq"] == signed["size"] == seq and beside["outcome"] == answer["outcome"]):
        return False
    if sha(canonical([sha(canonical([p["salt"], p["text"]])) for p in json.loads(envelope["payload"])["parts"]])) != envelope["payloadDigest"]:
        return False
    # The line keeps the same payload sealed.
    line = sha(canonical({**beside, "envelope": {**envelope, "payload": receipt["payload"]}}))
    # The tree of RFC 9162: a leaf is hashed after a 0, a pair after a 1. This is the last leaf, so each step has it on the right.
    root = hashlib.sha256(b"\0" + bytes.fromhex(line)).digest()
    for left in receipt["proof"]:
        root = hashlib.sha256(b"\1" + bytes.fromhex(left) + root).digest()
    try:
        key.verify(base64.b64decode(receipt["signed"]["signature"]), canonical(["kernel/checkpoint/v1", signed["source"], seq, signed["root"]]).encode())
    except InvalidSignature:
        return False
    return receipt["line"] == line and signed["root"] == root.hex()


def signed_read(who: Signer, source: str, query: str = "", created: int | None = None) -> dict[str, str]:
    """The headers of `GET /look`, signed as RFC 9421 says. The signature covers the method, the path and the query."""
    covered, name = '("@method" "@path" "@query")', urllib.parse.quote(source, safe="")
    params = f'{covered};created={int(time.time()) if created is None else created};keyid="{urllib.parse.quote(who.actor, safe="")}";alg="ed25519";tag="kernel/read/{name}"'
    base = f'"@method": GET\n"@path": /look\n"@query": ?{query}\n"@signature-params": {params}'
    return {"signature-input": f"sig={params}", "signature": f"sig=:{base64.b64encode(who.key.sign(base.encode())).decode()}:"}


@dataclass
class Door:
    """The host's HTTP door."""

    url: str
    source: str = "journal"

    def send(self, envelope: object) -> tuple[int, dict]:
        """The answer, or the refusal by its tag. Sending the same envelope again asks for the same answer."""
        return self._call("/act", canonical(envelope).encode(), {})

    def look(self, who: Signer, query: str = "", created: int | None = None) -> tuple[int, dict]:
        """What this reader may read, asked under their signature."""
        return self._call("/look" + (query and f"?{query}"), None, signed_read(who, self.source, query, created))

    def nodes(self, who: Signer) -> dict[str, dict]:
        """The nodes this reader may read, by their id."""
        code, body = self.look(who)
        if code != 200:
            raise PermissionError(f"{code} {body}")
        return {n["id"]: n for n in body["nodes"]}

    def _call(self, path: str, body: bytes | None, headers: dict[str, str]) -> tuple[int, dict]:
        try:
            with urllib.request.urlopen(urllib.request.Request(self.url + path, data=body, headers=headers), timeout=30) as res:
                return res.status, json.load(res)
        except urllib.error.HTTPError as e:
            return e.code, json.load(e)
