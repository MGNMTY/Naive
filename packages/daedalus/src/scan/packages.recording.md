# A real run of the package scan

Recorded on 2026-12-31 with OSV-Scanner 2.8.1 at its pinned checksum, against osv.dev. The answer is that day's: the public list grows.

A repository made for this run, whose lock file names lodash 4.17.4:

```text
$ node packages/daedalus/src/scan/packages.ts --root <that repository>
FAIL  package-lock.json: CVE-2018-16487: Package 'lodash@4.17.4' is vulnerable to 'CVE-2018-16487' (also known as 'GHSA-4xc9-xhrj-v574').
FAIL  package-lock.json: CVE-2018-3721: Package 'lodash@4.17.4' is vulnerable to 'CVE-2018-3721' (also known as 'GHSA-fvqr-27wr-82fm').
FAIL  package-lock.json: CVE-2019-1010266: Package 'lodash@4.17.4' is vulnerable to 'CVE-2019-1010266' (also known as 'SNYK-JS-LODASH-73639', 'GHSA-x5rq-j2xg-h7qm').
FAIL  package-lock.json: CVE-2019-10744: Package 'lodash@4.17.4' is vulnerable to 'CVE-2019-10744' (also known as 'SNYK-JS-LODASH-450202', 'GHSA-jf85-cpcp-j695').
FAIL  package-lock.json: CVE-2020-28500: Package 'lodash@4.17.4' is vulnerable to 'CVE-2020-28500' (also known as 'GHSA-29mw-wpgm-hmr9').
FAIL  package-lock.json: CVE-2020-8203: Package 'lodash@4.17.4' is vulnerable to 'CVE-2020-8203' (also known as 'GHSA-p6mc-m468-83gw').
FAIL  package-lock.json: CVE-2021-23337: Package 'lodash@4.17.4' is vulnerable to 'CVE-2021-23337' (also known as 'GHSA-35jh-r3h4-6jhm').
FAIL  package-lock.json: CVE-2025-13465: Package 'lodash@4.17.4' is vulnerable to 'CVE-2025-13465' (also known as 'GHSA-xxjr-mmjv-4gpg').
FAIL  package-lock.json: CVE-2026-4800: Package 'lodash@4.17.4' is vulnerable to 'CVE-2026-4800' (also known as 'GHSA-r5fr-rjxr-66jc').
(exit status 1)
```
