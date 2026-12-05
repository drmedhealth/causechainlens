# Contributing to CauseChainLens

Thank you for helping certifiers write clearer cause-of-death statements. Please read
[AGENTS.md](AGENTS.md) first: it lists the product rules (the certifier decides, rules must be
cited, no identifiers, no ICD coding, tone).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3602
```

Before opening a pull request, all of these must pass with zero warnings:

```bash
npm run lint && npm run typecheck && npm run format:check && npm test && npm run build && npm run test:e2e
```

`npm run test:e2e` serves the static export in `out/` on port 4602 (override with `E2E_PORT`).

## Proposing a rules correction

Rules are only as good as their citations. To correct, add or retire a rule:

1. Open a **Rules correction** issue (Issues → New issue → Rules correction) with the rule id,
   a synthetic example, and the source document, edition and page. Never include details of a
   real death.
2. In a pull request, edit `src/data/rules.ts` (or the term list in `src/data/terms.ts`). Every
   rule needs `source`, `section` (with the page), `url` (an official `https://www.cdc.gov/nchs/`
   document listed in `src/data/sources.ts`) and `verifiedOn` (the date you re-read the page).
   Write the summary in your own words; quote only short phrases.
3. Add or update the triggering case in `TRIGGERS` in `src/lib/engine/engine.test.ts`, plus a
   test for any false alarm you fixed.
4. If you re-verify the whole set, update `RULES_VERIFIED_ON` in `src/data/sources.ts`.

State-specific requirements are out of scope for the national rule set; propose them in an issue
first.

## Other good contributions

- **Examples.** New cases in `src/data/examples.ts` must be synthetic, list the rules they
  illustrate, and their "after" version must have no errors or warnings (the data test checks).
- **Term lists.** Add terms only when the cited source names them.
- **Accessibility and wording** improvements.

## Guidelines

- TypeScript strict, no `any`, no `!` outside tests, comments that explain why.
- Never call real AI providers in tests; use Playwright route interception or mocked fetch.
- UI must work in light and dark themes, at 320 px wide, by keyboard, and with reduced motion.
- Solid colours from the theme tokens only.
- Keep the tone dignified: the subject is death.
- No real case data, API keys or secrets anywhere, including screenshots.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

## Reporting bugs

Open an issue with steps to reproduce, using synthetic wording. For security issues, see
[SECURITY.md](SECURITY.md).
