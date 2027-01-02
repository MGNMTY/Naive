// The rules Opengrep reads our code by (EE-795), written here and nowhere else: no ready-made rule comes with it (EE-794).
// Each holds one or more of the standard's detection patterns, numbered as in code-patterns.ts, and names what it looks for
// in TypeScript and JavaScript.
//
// Most follow a value. It starts where something outside the program sends it in, `SOURCES`, and is followed through
// assignments and calls inside one file. It is a finding when it arrives, unchanged, where it can do harm. What a rule does
// not know is a check of our own on the way: such a place goes on known-weaknesses.json with the check that makes it safe.

/** One pattern of Opengrep's rule language, or several joined. */
export type Match =
  | { readonly pattern: string }
  | { readonly "pattern-either": readonly Match[] }
  | { readonly "pattern-inside": string }
  | { readonly "pattern-not-regex": string }
  | { readonly "metavariable-regex": { readonly metavariable: string; readonly regex: string } }
  | { readonly "focus-metavariable": string }
  | { readonly patterns: readonly Match[] };

interface Said {
  readonly id: string;
  /** The standard's detection patterns this rule looks for. */
  readonly holds: readonly number[];
  /** What a finding says. */
  readonly says: string;
}
/** A value from outside that arrives at `into`, unless it went through one of `safe`. */
interface Followed extends Said { readonly into: readonly Match[]; readonly safe?: readonly string[] }
/** Code that is a finding wherever it stands. A shape beside a plain pattern is one that names a metavariable of the match. */
interface Seen extends Said { readonly written: readonly (string | Match)[] }
export type CodeRule = Followed | Seen;

const any = (...patterns: readonly string[]): Match => ({ "pattern-either": patterns.map((pattern) => ({ pattern })) });
const inside = (...patterns: readonly string[]): Match => ({ "pattern-either": patterns.map((p) => ({ "pattern-inside": p })) });
/** The part `$X` of each of these, where `$F` is one of `names`. */
const at = (patterns: readonly string[], names?: string): Match => ({
  patterns: [any(...patterns), ...(names === undefined ? [] : [{ "metavariable-regex": { metavariable: "$F", regex: `^(${names})$` } }]), { "focus-metavariable": "$X" }],
});

const PARTS = "url|originalUrl|body|query|params|headers|cookies|json|text|formData|arrayBuffer|nextUrl";
/** What someone outside sends in: a web request, by its type or by the name it goes by, and what a request streams. */
export const SOURCES: readonly Match[] = [
  { patterns: [{ pattern: "$REQ.$F" }, { "metavariable-regex": { metavariable: "$REQ", regex: "^(req|request|(ctx|c|context|event)\\.(req|request))$" } }, { "metavariable-regex": { metavariable: "$F", regex: `^(${PARTS})$` } }] },
  { patterns: [any("($REQ: IncomingMessage).$F", "($REQ: Request).$F", "($REQ: NextRequest).$F"), { "metavariable-regex": { metavariable: "$F", regex: `^(${PARTS})$` } }] },
  { patterns: [inside("const {..., $F, ...} = $REQ; ...", "const {..., $F: $V, ...} = $REQ; ..."), { "metavariable-regex": { metavariable: "$REQ", regex: "^(req|request)$" } }, { "metavariable-regex": { metavariable: "$F", regex: `^(${PARTS})$` } }, any("$F", "$V")] },
  { patterns: [{ "pattern-inside": "$REQ.on(\"data\", ($CHUNK) => { ... })" }, { "metavariable-regex": { metavariable: "$REQ", regex: "^(req|request)$" } }, { pattern: "$CHUNK" }] },
];

/** What a file has to hold for any rule to match in it, so that no other file is read. It is wider than the rules. */
export const WORTH_READING = new RegExp([
  `\\b(req|request)\\b\\s*[?!]?\\.\\s*(${PARTS}|on)\\b`, "\\}\\s*=\\s*(await\\s+)?(req|request)\\b", "\\b(IncomingMessage|NextRequest|Request)\\b",
  "\\b(noent|replaceEntities|resolveExternalEntities|dtdload|password|createHmac|createCipheriv)\\b", "\\.sign\\(",
  "\\bnew Buffer\\b", "url\\.parse\\(", "\\bcreateDecipher\\b", "\\bcreateCipher\\b", "\\bpunycode\\b", "[\"']request[\"']",
  "\\bmode\\s*:", "\\bopenSync\\(",
  "while\\s*\\(\\s*true\\s*\\)",
  "catch\\s*\\(", "catch\\s*\\{",
].join("|"));

const FILE_CALLS = "(\\w+\\.)*(readFile|readFileSync|writeFile|writeFileSync|appendFile|appendFileSync|open|openSync|createReadStream|createWriteStream|rm|rmSync|unlink|unlinkSync|rmdir|rmdirSync|mkdir|mkdirSync|readdir|readdirSync|copyFile|copyFileSync|rename|renameSync|readText|writeText|readBytes|sendFile)";
const START_CALLS = "((cp|child_process|childProcess)\\.)?(exec|execSync|spawn|spawnSync|execFile|execFileSync|fork|runProcess)";
const NUMBERS = ["Number(...)", "parseInt(...)", "parseFloat(...)", "Number.parseInt(...)"];

export const CODE_RULES: readonly CodeRule[] = [
  {
    id: "path-from-outside", holds: [85],
    says: "a path built from what someone outside sent reaches a file; a path with .. in it leaves the folder. Keep only its base name, or look the file up in a list",
    into: [at(["$F($X, ...)"], FILE_CALLS)], safe: ["basename(...)", "$P.basename(...)", ...NUMBERS],
  },
  {
    id: "query-from-outside", holds: [86, 87],
    says: "a database query is built from what someone outside sent. Give the value as a parameter",
    into: [at(["$DB.$F($X, ...)"], "query|unsafe|raw|\\$queryRawUnsafe|\\$executeRawUnsafe|prepare")], safe: NUMBERS,
  },
  {
    id: "document-path-from-outside", holds: [88],
    says: "an XPath expression is built from what someone outside sent. Give the value as a variable of the expression",
    into: [at(["document.evaluate($X, ...)", "$P.evaluate($X, ...)", "xpath.select($X, ...)", "xpath.select1($X, ...)", "xpath.parse($X)"])], safe: NUMBERS,
  },
  {
    id: "directory-from-outside", holds: [89],
    says: "a directory (LDAP) search or bind is given a name built from what someone outside sent. Escape the name, or choose it from a list",
    into: [{ patterns: [any("$D.search($X, ...)", "$D.bind($X, ...)"), { "metavariable-regex": { metavariable: "$D", regex: "^(client|ldap|directory|dir|ad|conn|connection)$" } }, { "focus-metavariable": "$X" }] }],
    safe: [...NUMBERS, "encodeURIComponent(...)", "escapeDN(...)", "escapeFilter(...)", "ldapEscape(...)"],
  },
  {
    id: "page-from-outside", holds: [91],
    says: "what someone outside sent is written into a page as it came. Escape it, or let React write it as text",
    into: [at(["$E.innerHTML = $X", "$E.outerHTML = $X", "$E.insertAdjacentHTML($P, $X)", "document.write($X)", "({__html: $X})", "$RES.end($X, ...)", "$RES.send($X)", "new Response($X, ...)"])],
    safe: ["JSON.stringify(...)", "encodeURIComponent(...)", "$F.sanitize(...)", "escapeHtml(...)", ...NUMBERS],
  },
  {
    id: "command-from-outside", holds: [92],
    says: "a program is started with what someone outside sent. Choose the program and its arguments from a list",
    into: [at(["$F($X, ...)", "$F($A, $X, ...)", "$F({..., command: $X, ...})", "$F({..., args: $X, ...})"], START_CALLS)], safe: NUMBERS,
  },
  {
    id: "code-from-outside", holds: [128],
    says: "what someone outside sent is run as code. Never run it",
    into: [at(["eval($X)", "new Function(..., $X)", "$VM.runInNewContext($X, ...)", "$VM.runInThisContext($X, ...)", "$VM.runInContext($X, ...)", "new $VM.Script($X, ...)", "setTimeout($X, ...)"])], safe: NUMBERS,
  },
  {
    id: "object-from-outside", holds: [98],
    says: "an object is rebuilt from bytes someone outside sent, and rebuilding can run code. Read JSON and check its shape",
    into: [at(["$V.deserialize($X)", "deserialize($X)", "$S.unserialize($X)", "unserialize($X)"])],
  },
  {
    id: "index-from-outside", holds: [94],
    says: "what someone outside sent chooses a place in a list, unchecked. Check that it is a whole number inside the list",
    into: [{ patterns: [any("$A[$X]"), { "focus-metavariable": "$X" }] }],
  },
  {
    id: "format-from-outside", holds: [96],
    says: "what someone outside sent is used as the format of a message, so its % signs are read as orders. Give it as a value after a format of ours",
    into: [at(["util.format($X, $Y, ...)", "console.log($X, $Y, ...)", "console.error($X, $Y, ...)", "console.warn($X, $Y, ...)", "console.info($X, $Y, ...)"])], safe: NUMBERS,
  },
  {
    id: "loop-from-outside", holds: [97],
    says: "what someone outside sent decides how often a loop runs. Set a largest number first",
    into: [at(["for (...; $B; ...) $S", "while ($B) $S", "do { ... } while ($B);"].flatMap((loop) => ["$N < $X", "$N <= $X", "$X > $N", "$X >= $N", "$N !== $X", "$X"].map((until) => loop.replace("$B", () => until))))], safe: ["Math.min(...)"],
  },
  {
    id: "size-from-outside", holds: [95],
    says: "how much memory to make is what someone outside sent, so one request can make it big. Cap it with Math.min",
    into: [
      at(["$F($X, ...)"], "(\\w+\\.)*(alloc|allocUnsafe|allocUnsafeSlow)"),
      { patterns: [any("new Array($X)"), { "focus-metavariable": "$X" }] },
      { patterns: [any("$S.repeat($X)"), { "focus-metavariable": "$X" }] },
    ],
    safe: ["Math.min(...)"],
  },
  {
    id: "xml-reads-others", holds: [83],
    says: "an XML reader is told to fetch what the document points at, so a document can read our files. Leave that off",
    written: ["$L.parseXml($A, {..., noent: true, ...})", "$L.parseXmlString($A, {..., noent: true, ...})", "$L.parseXml($A, {..., replaceEntities: true, ...})", "$L.parseXmlAsync($A, {..., noent: true, ...})", "new $P({..., noent: true, ...})", "new $P({..., resolveExternalEntities: true, ...})"],
  },
  {
    id: "xml-loads-its-own", holds: [84],
    says: "an XML reader is told to load the document's own type definition, so the document writes what its names mean. Leave that off",
    written: ["$L.parseXml($A, {..., dtdload: true, ...})", "$L.parseXmlString($A, {..., dtdload: true, ...})", "$L.parseXmlAsync($A, {..., dtdload: true, ...})", "new $P({..., dtdload: true, ...})"],
  },
  {
    id: "password-in-the-code", holds: [43],
    says: "a password or key is written in the code that connects with it. Read it from the environment by its name",
    written: ["$C({..., password: \"=~/.+/\", ...})", "new $C({..., password: \"=~/.+/\", ...})", "createHmac($A, \"=~/.+/\")", "$M.createHmac($A, \"=~/.+/\")", "createCipheriv($A, \"=~/.+/\", ...)", "$M.createCipheriv($A, \"=~/.+/\", ...)", "$J.sign($A, \"=~/.+/\", ...)"],
  },
  {
    id: "library-out-of-use", holds: [93],
    says: "a library Node took out of use still runs here. Use the one that replaces it",
    written: [
      "new Buffer(...)", "url.parse(...)", "createDecipher(...)", "$C.createDecipher(...)", "createCipher(...)", "$C.createCipher(...)",
      "import $X from \"punycode\"", "import * as $X from \"punycode\"", "import $X from \"node:punycode\"",
      "require(\"punycode\")", "require(\"node:punycode\")", "import $X from \"request\"", "require(\"request\")",
    ],
  },
  {
    id: "wide-file-mode", holds: [100],
    says: "a file is made with permissions that let another account write it. Make secrets 0o600",
    written: [
      { patterns: [
        { "pattern-either": ["$FS.writeFile($P, $D, { ..., mode: $M, ... })", "writeFile($P, $D, { ..., mode: $M, ... })",
          "$FS.writeFileSync($P, $D, { ..., mode: $M, ... })", "writeFileSync($P, $D, { ..., mode: $M, ... })",
          "$FS.openSync($P, $FL, $M)", "openSync($P, $FL, $M)", "$FS.open($P, $FL, $M, ...)", "open($P, $FL, $M, ...)"].map((pattern) => ({ pattern })) },
        { "metavariable-regex": { metavariable: "$M", regex: "^(0o?[0-7][2367][0-7]|0o?[0-7][0-7][2367]|438|511)$" } },
        { "focus-metavariable": "$M" },
      ] },
    ],
  },
  {
    id: "loop-without-exit", holds: [54],
    says: "a `while (true)` loop has no way out of its span, so its body is stuck repeating forever. Return from it, or break",
    written: [
      { patterns: [
        { pattern: "while (true) { ... }" },
        { "pattern-not-regex": "\\b(return|break|throw)\\b" },
      ] },
    ],
  },
  {
    id: "useless-catch", holds: [22],
    says: "an exception is caught only to be thrown again, so the catch did nothing. Drop the catch, or do something with it",
    written: ["catch ($E) { throw $E; }"],
  },
];

/** The rules as Opengrep reads them. Pure. */
export const config = (rules: readonly CodeRule[] = CODE_RULES): string => JSON.stringify({
  rules: rules.map((r) => ({
    id: r.id, languages: ["typescript", "javascript"], severity: "ERROR", message: r.says,
    ...("into" in r
      ? { mode: "taint", options: { taint_intrafile: true }, "pattern-sources": SOURCES, "pattern-sinks": r.into, ...(r.safe === undefined ? {} : { "pattern-sanitizers": r.safe.map((pattern) => ({ pattern })) }) }
      : { "pattern-either": r.written.map((written) => (typeof written === "string" ? { pattern: written } : written)) }),
  })),
});
