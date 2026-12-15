# APQC PCF 8.0 definitions

APQC's 13 Definitions and Key Measures articles for the Process Classification Framework 8.0, cross-industry, one PDF per category, exactly as APQC publishes them (EE-335).
Each element from level 1 to level 5 has its definition here, under its hierarchy id and five-digit element id, and most categories list key measures.

They are the reference for what each element does and what it needs before it can start.
[`pcf.json`](../pcf.json) holds the hierarchy ids, names and element ids taken from them.
[`definitions.json`](./definitions.json) holds each element's definition verbatim under its hierarchy id, taken from these PDFs with pdftotext and cut at each element's heading (EE-337); the element modules in each function's `pcf/` folder carry it as APQC's note.
Naive's own element contracts are written in IDEF0 ICOM from these definitions and do not copy them.

APQC's Process Classification Framework® (PCF) is an open standard developed by APQC, a nonprofit that promotes benchmarking and best practices worldwide. The PCF is intended to facilitate organizational improvement through process management and benchmarking, regardless of industry, size, or geography. To download the full PCF or industry-specific versions of the PCF, as well as associated measures and benchmarking, please visit www.apqc.org/pcf.

APQC grants a perpetual, worldwide, royalty-free license to use, copy, publish, modify, and create derivative works of the PCF, provided that all copies of the PCF and any derivative works contain the attribution above.

[`pcf-definitions.json`](../pcf-definitions.json) carries each element's definition and suggested KPIs as data, read from these articles by `node scripts/import-pcf-definitions.ts <articles dir>`, which takes the text `pdftotext -layout` gives of each PDF.
`node packages/naive/src/engine/pcf-page.ts` renders that data, with what the element graph attaches to each element, as one navigable page, `docs/reference/PCF.html`.
