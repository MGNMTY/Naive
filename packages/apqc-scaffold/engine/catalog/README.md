# catalog

- The shared catalog, owned by Naive. Each real-world entity exists once and is shared by all customers.
- It is organised by entity type, not by PCF.
- It holds no code.

## What it holds

- `companies/`: companies, including those a customer treats as competitors or substitutes.
- `trends/`: trends, versioned like companies.
- `segments/`: demographic segments, versioned like companies.
- `industries/`: industry anatomy, keyed by industry, versioned.
- `industry-regulations/`: regulation keyed by (industry, jurisdiction), versioned.
- `markets/`: markets with their total market size, versioned.
- `signals/`: signals about companies, one folder per company, versioned, including the landscape facts (rounds, launches, first seen, last seen).
- `people/`: key people.

- Every entity type here is written only by naive.catalog-writer and approved by Naive per version; each new version starts as draft.

## Export

- A copy of catalog fields: paying users only.
