<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CauseChainLens: rules for contributors and coding agents

CauseChainLens is a **static, client-side** helper for completing the cause-of-death section
(items 31 to 44) of the U.S. Standard Certificate of Death. A deterministic rules engine checks a
draft against published NCHS guidance and shows cited findings. An optional BYOK AI model can
explain the findings and suggest wording; it never decides anything.

The app is a static export (`output: "export"`): no route handlers that need a server, no server
actions, no `headers()` or `cookies()`, no middleware/proxy.

## Non-negotiable product rules

1. **The certifier decides.** Nothing in the UI, the engine or the AI prompt may state or imply
   that the tool determines the cause or manner of death. The certifier is legally responsible.
   Show `CLINICIAN_NOTICE` wherever AI output appears.
2. **Rules data must be cited.** Every rule in `src/data/rules.ts` carries `source`, `section`
   (page), `url` (an official `https://www.cdc.gov/nchs/` document) and `verifiedOn`. Every term
   list in `src/data/terms.ts` carries citations. Summaries are in our own words. If a check
   cannot be traced to a source, leave it out and list it as a coverage gap. `src/data/data.test.ts`
   enforces the schema.
3. **No decedent identifiers.** No fields for name, date of birth, SSN, address, or dates of
   death or injury. Age (capped at 90) and sex exist only because the pregnancy and infant rules
   need them. Examples and fixtures are synthetic.
4. **No ICD-10 coding.** Show the underlying cause _as entered_ (lowest completed Part I line)
   and link to https://icdcodefinder.com, stated as a coverage gap.
5. **Store nothing by default.** The worksheet lives in memory (`worksheetStore`). "Keep this
   session" (off by default) uses sessionStorage only. localStorage holds preferences, the
   first-visit flag and encrypted keys.
6. **AI is optional and explains only.** The prompt (`src/lib/ai/prompts.ts`) sends the
   structured worksheet and findings, shown to the user first; the item 43 narrative is opt-in.
   The model may suggest wording and ask questions; it may not change a finding or assert a
   cause.
7. **Wording.** Never use the banned words listed in `src/lib/banned-words.test.ts` (the test
   and CI enforce this). State that the project is not affiliated with CDC/NCHS and that state
   requirements vary (`AFFILIATION_NOTICE`).
8. **Tone.** The subject is death. Dignified, plain copy; no playful language, no bouncy or
   attention-seeking motion on the worksheet.
9. **New network destinations** require updating the CSP in `render.yaml`, `SECURITY.md` and the
   privacy page.
10. **Accessible (WCAG 2.2 AA).** Severity is never colour-only (icon + word), every control
    works by keyboard, results are announced politely, motion is opacity/transform only and off
    under `prefers-reduced-motion`. The 3D hero is decorative with a 2D fallback.
11. **Design:** archival / official-document style. Newsreader headings, Public Sans body, IBM
    Plex Mono for line letters, item numbers and intervals; ruled lines, thin borders, 4 to 6 px
    radii, no hard-offset shadows. Aubergine / violet / antique-gold tokens in
    `src/app/globals.css`. Solid colours only (no colour blends; tests and CI check), dark mode for
    every surface. Findings appear as margin notes beside the item they concern.

## Layout

| Path                     | What                                                                            |
| ------------------------ | ------------------------------------------------------------------------------- |
| `src/lib/config/site.ts` | Brand name, `SITE_URL`, repo URL, notices: the only place to rename.            |
| `src/data/sources.ts`    | The official documents cited, with edition, URL and `verifiedOn`.               |
| `src/data/rules.ts`      | The 51 rules (id, category, severity, summary, fix, citation).                  |
| `src/data/terms.ts`      | Cited term lists (mechanisms, nonspecific terms, referral list, abbreviations). |
| `src/data/examples.ts`   | Synthetic before/after cases.                                                   |
| `src/lib/engine/`        | Deterministic engine: matching, interval parsing, checks, underlying cause.     |
| `src/lib/worksheet/`     | Worksheet schema (zod) and plain-text export.                                   |
| `src/lib/ai/`            | Provider adapters, explanation prompt.                                          |
| `src/lib/crypto/`, `db/` | Encrypted key vault (IndexedDB holds the device key only).                      |
| `src/features/`          | UI by feature (worksheet, examples, print, ai, hero, home, settings).           |
| `src/stores/`            | zustand stores (settings persisted, worksheet in memory).                       |
| `e2e/`                   | Playwright smoke tests. AI is always mocked via route interception.             |

## Code standards

TypeScript strict with `noUncheckedIndexedAccess`; no `any`, no non-null `!` outside tests;
inline type imports. `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`,
`npm run build` and `npm run test:e2e` must pass with zero warnings. Prettier at 100 columns.
Comments explain why. Tests live next to code as `*.test.ts(x)`; every rule has a triggering
test in `src/lib/engine/engine.test.ts`. Never put real case data or real keys in code, fixtures
or screenshots.
