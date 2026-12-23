// The one page's script, run in the person's browser. It does two things: it makes and touches passkeys, and it asks the person
// about an assistant. What says which request the page is for comes after the # of the address, so no server sees it in an
// address, and it leaves the address bar at once. It opens nothing without the code the person types.
//
// build.ts compiles this file alone and the Worker serves it as /passkey.js.

type Options = PublicKeyCredentialCreationOptionsJSON & PublicKeyCredentialRequestOptionsJSON;
type Said = { readonly status: number; readonly body: Record<string, unknown> };

const at = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new TypeError(`the page has no ${id}`);
  return found;
};
const show = (id: string): void => { for (const part of document.querySelectorAll<HTMLElement>("main > section")) part.hidden = part.id !== id; };
const text = (id: string, value: string): void => { at(id).textContent = value; };

/** A moment as this person's own browser writes it. */
const day = (at: unknown): string => new Date(String(at)).toLocaleString([], { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

const post = (path: string, body: unknown): Promise<Said> =>
  fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" })
    .then((r) => r.json().then((json: Record<string, unknown>) => ({ status: r.status, body: json })))
    .catch(() => ({ status: 0, body: { message: "Naive could not be reached. Check your connection and try again." } }));

/** Shows why a step was refused. A refusal that ends the page takes its buttons away. */
const refused = (said: Said): void => {
  const why = String(said.body["why"] ?? "");
  text("trouble", String(said.body["message"] ?? "Something went wrong. Try again."));
  at("trouble").hidden = false;
  if (["expired-link", "has-passkey", "not-this-page", "not-understood"].includes(why)) for (const b of document.querySelectorAll<HTMLButtonElement>("button")) b.hidden = true;
};
const quiet = (): void => { at("trouble").hidden = true; };

const busy = (button: HTMLButtonElement, work: () => Promise<void>): void => {
  button.addEventListener("click", () => {
    quiet();
    button.disabled = true;
    work().catch((e: unknown) => {
      const name = e instanceof Error ? e.name : "";
      refused({ status: 0, body: { message: name === "NotAllowedError" ? "No passkey was used. Try again when you are ready." : name === "SecurityError" ? "This page is not at the address your passkey belongs to. Open the address from your command line." : name === "InvalidStateError" ? "This device has a passkey for this account already. Use another device, or a security key." : "This browser could not use a passkey. Try another browser, or your phone." } });
    }).finally(() => { button.disabled = false; });
  });
};
const button = (id: string): HTMLButtonElement => at(id) as HTMLButtonElement;

/** The page's own request, and the code that was typed for it. */
type Linked = { readonly link: string; readonly typed: string };
const create = (linked: Linked): Promise<Said> =>
  post("/passkey/add/options", linked).then((o) => {
    if (o.status !== 200) return o;
    return navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(o.body as unknown as Options) })
      .then((made) => post("/passkey/add/verify", { ...linked, response: (made as PublicKeyCredential).toJSON() }));
  });

const touch = (asked: Linked | { readonly query: string }): Promise<Said> =>
  post("/passkey/touch/options", "link" in asked ? asked : {}).then((o) => {
    if (o.status !== 200) return o;
    return navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(o.body as unknown as Options) })
      .then((used) => post("/passkey/touch/verify", { ...asked, response: (used as PublicKeyCredential).toJSON() }));
  });

const follow = (said: Said): void => {
  if (said.status !== 200) return refused(said);
  const next = said.body["next"];
  if (typeof next === "string") return location.assign(next);
  const mark = said.body["mark"];
  if (typeof mark === "string") { text("done-mark", mark); at("done-made").hidden = false; }
  show("done");
};

/** The page for one request, once the right code was typed. */
const goesOn = (linked: Linked, { does, first, device, until, mark, added_at }: Record<string, unknown>): void => {
  const lets = (made: unknown): void => { text("let-mark", String(made)); show("let"); };
  if (does === "signs-in") { text("touch-device", String(device)); text("touch-until", day(until)); show(first === true ? "add" : "touch"); }
  else if (does === "removes") { text("gone-mark", String(mark)); text("gone-added", day(added_at)); show("gone"); }
  else if (mark === undefined) show("more"); else lets(mark);
  busy(button("add-go"), () => create(linked).then((r) => (r.status === 200 ? show("touch") : refused(r))));
  busy(button("more-go"), () => create(linked).then((r) => (r.status === 200 ? lets(r.body["mark"]) : refused(r))));
  for (const id of ["touch-go", "let-go", "gone-go"]) busy(button(id), () => touch(linked).then(follow));
  for (const id of ["add-no", "touch-no", "more-no", "let-no", "gone-no"]) busy(button(id), () => post("/passkey/refuse", linked).then((r) => (r.status === 200 ? show("refused") : refused(r))));
};

const passkeyPage = (): void => {
  const link = location.hash.slice(1);
  const query = location.search.slice(1);
  history.replaceState(null, "", location.pathname + location.search);
  if (link) {
    const typed = at("typed") as HTMLInputElement;
    show("code");
    typed.focus();
    // A person ends a line with Enter, as on the command line the code comes from.
    typed.addEventListener("keydown", (e) => { if (e.key === "Enter") button("code-go").click(); });
    busy(button("code-go"), () => post("/passkey/request", { link, typed: typed.value }).then((said) => {
      if (said.status === 200) return goesOn({ link, typed: typed.value }, said.body);
      if (said.body["why"] === "expired-link") show("ended");
      refused(said);
    }));
  } else if (query.includes("client_id=")) {
    show("assistant");
    busy(button("assistant-go"), () => touch({ query }).then(follow));
  } else show("nothing");
};

const allowPage = (): void => {
  const query = location.search.slice(1);
  void post("/allow/request", { query }).then((said) => {
    if (said.status !== 200) { show("ended"); return refused(said); }
    text("allow-assistant", String(said.body["assistant"]));
    text("allow-sends", String(said.body["sends_to"]));
    text("allow-until", day(said.body["until"]));
    show("allow");
    busy(button("allow-yes"), () => navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(said.body["options"] as unknown as Options) })
      .then((used) => post("/allow/answer", { query, allow: true, grant: said.body["grant"], response: (used as PublicKeyCredential).toJSON() })).then(follow));
    busy(button("allow-no"), () => post("/allow/answer", { query, allow: false }).then(follow));
  });
};

// A second link opened in this same tab changes only the part after the #, which loads nothing by itself.
addEventListener("hashchange", () => location.reload());
if (location.pathname === "/allow") allowPage(); else passkeyPage();
