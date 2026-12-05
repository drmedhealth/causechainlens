# CauseChainLens

**Cause-of-death statements, checked against NCHS guidance.** An open-source helper for
physicians, medical examiners, coroners and residents completing the cause-of-death section of
the U.S. Standard Certificate of Death.

Draft Part I (lines a to d with intervals), Part II, the manner of death and the checkboxes.
CauseChainLens checks the draft against 51 rules drawn from the NCHS handbooks (terminal events
without a cause, vague and nonspecific terms, abbreviations, one condition per line, interval
order, specificity, manner and medical examiner or coroner referral, and the autopsy, tobacco and
pregnancy items). Every finding is set in the margin beside the item it concerns, with a fix and a
citation to the document and page. Copy the result as text or print a page laid out like the
certificate section.

> For certifiers. The certifier decides the cause and manner of death and is legally
> responsible. CauseChainLens checks wording against NCHS guidance; it never determines a cause.
> Not affiliated with or endorsed by CDC or NCHS. State requirements vary; follow your state's
> instructions and EDRS.

- **Live site:** https://causechainlens.com
- **Licence:** MIT · Developed by Dr. Nilesh Panchal
- **Support the project:** [/support](https://causechainlens.com/support) ·
  [GitHub Sponsors](https://github.com/sponsors/drmedhealth)

---

## Features

| Area                      | What you get                                                                                                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Worksheet**             | Items 31 to 44 laid out like the 2003 certificate: Part I lines a to d with intervals, Part II, manner (item 37), ME/coroner contacted (31), autopsy (33, 34), tobacco (35), pregnancy (36), injury (40, 41, 43, 44). |
| **Rules engine (no AI)**  | 51 deterministic rules in five categories, each with severity (error, warning, suggestion), the line it applies to, a fix, and a citation (`source`, page, URL, `verifiedOn`).                                        |
| **Margin notes**          | Findings appear beside the line or item they concern, like an editor's notes, plus a full list with "what the guidance says" and links to the source pages.                                                           |
| **Underlying cause**      | The lowest completed Part I line is highlighted as the underlying cause _as entered_, with the NCHS definition. ICD-10 coding is not attempted; a link to icdcodefinder.com is provided.                              |
| **Examples**              | Ten synthetic before/after cases (cardiac arrest alone, old age, sepsis without a source, cancer without a site, a fall in an older adult, abbreviations, stroke type, overdose, renal failure, prematurity).         |
| **Copy and print**        | "Copy as worksheet text" with every finding and citation; a print view laid out like the certificate section.                                                                                                         |
| **Learn and Coverage**    | `/learn`: the principles in plain words with page references. `/coverage`: every rule by category, the sources with dates, the coverage gaps, and how to report a correction.                                         |
| **AI explanation (BYOK)** | Optional. Your chosen model explains the findings, offers wording options and asks clarifying questions. It cannot change findings and never asserts a cause. You see exactly what is sent.                           |
| **Extras**                | First-visit notice, keep-session toggle (sessionStorage only, off by default), light/dark/system themes, a 3D causal-chain hero with a 2D fallback.                                                                   |

## How it works

```
 worksheet (memory) ──► normalise ──► structure checks ──┐
                    │              ──► term lists ───────┤
                    │              ──► specificity ──────┼──► findings (rule id, severity,
                    │              ──► manner / referral ┤      target, fix, citation)
                    │              ──► checkbox items ───┘            │
                    │                                                 ├──► margin notes + list
                    └──► lowest completed Part I line ──► underlying  ├──► copy as text / print
                                                                      │
                          (optional) worksheet + findings ──► your AI provider ──► explanation
```

- `src/data/sources.ts`: the official documents cited, each with edition, URL and verified date.
- `src/data/rules.ts`: the rules. `src/data/terms.ts`: the cited term lists.
- `src/lib/engine/`: matching, interval parsing and the checks. Pure TypeScript, unit-tested.
- `src/lib/ai/prompts.ts`: the explanation prompt (never decides cause or manner).

## Data sources and licences

All sources are U.S. federal government works (public domain). Summaries are in our own words.
Rules data verified on **2026-12-05**.

| Source                                                                                                                                  | Edition                       | Used for                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------- |
| [Physician's Handbook on Medical Certification of Death](https://www.cdc.gov/nchs/data/nvss/handbook/2023-Physicians-mcod-handbook.pdf) | 2023 revision                 | Primary source: Part I/II, terms, specificity, items 31–44 |
| [Medical Examiners' and Coroners' Handbook on Death Registration](https://www.cdc.gov/nchs/data/misc/hb_me.pdf)                         | 2003 revision                 | Manner of death, pending and undetermined                  |
| [Physician's Handbook (2003)](https://www.cdc.gov/nchs/data/misc/hb_cod.pdf)                                                            | 2003 revision                 | Earlier edition, for reference                             |
| [Instructions for completing the cause-of-death section](https://www.cdc.gov/nchs/data/dvs/blue_form.pdf)                               | August 2004                   | General instructions, nonspecific terms                    |
| [Instructions for injury deaths](https://www.cdc.gov/nchs/data/dvs/red_form.pdf)                                                        | August 2004                   | Injury and poisoning, items 38–44                          |
| [U.S. Standard Certificate of Death](https://www.cdc.gov/nchs/data/dvs/death11-03final-acc.pdf)                                         | Rev. 11/2003                  | Item numbers and labels                                    |
| [Death certification problems](https://www.cdc.gov/nchs/nvss/writing-cod-statements/death_certification_problems.htm)                   | Web page, reviewed 2015-11-06 | Uncertainty, terms needing an etiology                     |
| [Writing cause-of-death statements](https://www.cdc.gov/nchs/nvss/writing-cause-of-death-statements.htm)                                | Web page, reviewed 2026-10-28 | Index of NCHS guidance                                     |
| [NVSR 69(2): maternal mortality, 2018](https://www.cdc.gov/nchs/data/nvsr/nvsr69/nvsr69-02-508.pdf)                                     | January 30, 2020              | Pregnancy checkbox use (ages 10 to 44)                     |

## Coverage and gaps

| Category                   |  Rules |
| -------------------------- | -----: |
| Structure of Part I and II |     14 |
| Terms                      |      7 |
| Specificity                |     11 |
| Manner and referral        |     11 |
| Checkbox items             |      8 |
| **Total**                  | **51** |

Not covered (also listed on `/coverage`):

- **ICD-10 coding and NCHS underlying-cause selection.** Use a coding tool such as
  [icdcodefinder.com](https://icdcodefinder.com).
- **State-specific requirements**, referral rules and EDRS edits.
- **Clinical correctness** of the chain: only wording and structure are checked.
- **Misspellings, unusual synonyms and drug brand names** may not be recognised.
- Items **38, 39 and 42** and decedent identifiers are deliberately not collected.
- **Fetal death reports** and state certificate variants.
- Checks we could not trace to a cited page were left out: asystole as a listed mechanism,
  acute-versus-chronic renal failure wording, COPD as an automatic tobacco prompt.

## Privacy model

CauseChainLens is designed so the worksheet stays in your browser; AI requests go only to the
provider you choose with your own key.

- It is a **static site**. There is no CauseChainLens server, database, account or analytics.
- The worksheet has **no fields for identifiers**: no name, date of birth, SSN, address, or dates
  of death or injury. Age (capped at "90 or older") and sex are used only by the pregnancy and
  infant rules.
- The worksheet lives in memory. "Keep this session" is off by default and uses sessionStorage.
- The only network calls are the ones you start, straight from the browser to your provider.
- A strict Content Security Policy (`render.yaml`) limits `connect-src` to the provider APIs and
  `localhost:11434` for Ollama.

## Bring your own key

| Provider            | Default model               | Notes                                                                                                                |
| ------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Anthropic (default) | `claude-opus-5-5`           | Official SDK, browser-direct streaming.                                                                              |
| OpenAI              | `gpt-5.5`                   | Chat Completions streaming.                                                                                          |
| Google Gemini       | `gemini-3.8-flash`          | `streamGenerateContent` (SSE).                                                                                       |
| OpenRouter          | `anthropic/claude-opus-5.5` | One key, many models.                                                                                                |
| Ollama (local)      | `llama3.3`                  | No key; nothing leaves your machine. Start Ollama with `OLLAMA_ORIGINS=https://causechainlens.com` (or your origin). |

The model picker is a list of current models plus **Custom model…**. Keys are encrypted with
AES-GCM using a random, **non-extractable** Web Crypto device key kept in IndexedDB; only
`{iv, ciphertext}` is stored in localStorage. See [SECURITY.md](SECURITY.md). The checker, examples,
copy and print all work without a key.

## Development

Requires Node 22+.

```bash
npm install
npm run dev            # http://localhost:3602
npm run lint           # ESLint, zero warnings allowed
npm run typecheck      # TypeScript strict, noUncheckedIndexedAccess
npm run format:check   # Prettier
npm test               # Vitest (rules schema, engine paths, wording, support addresses, UI)
npm run build          # static export to ./out
npm run test:e2e       # Playwright against ./out on port 4602 (E2E_PORT); AI is mocked
```

Stack: Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, framer-motion, React
Three Fiber, zod, zustand, Vitest, Playwright.

## Deploy to Render

The repo includes a [Render Blueprint](render.yaml) for a free static site:

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repository.
3. Render runs `npm ci && npm run build` and publishes `./out` with the security headers and
   clean-URL rewrites from `render.yaml`.
4. Add the custom domain (`causechainlens.com` and `www.causechainlens.com`) and point DNS at
   Render (an ALIAS/A record for the apex, CNAME for `www`).

Set `NEXT_PUBLIC_SITE_URL` if you deploy elsewhere; it is used for canonical links, the sitemap
and robots.txt.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Rule corrections are very
welcome: open a **Rules correction** issue with the document, edition and page. Synthetic wording
only, never details of a real death.

## Licence

[MIT](LICENSE) © 2026 Dr. Nilesh Panchal.
