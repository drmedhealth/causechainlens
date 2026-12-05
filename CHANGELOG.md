# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-05

### Added

- Cause-of-death worksheet laid out like items 31 to 44 of the 2003 U.S. Standard Certificate of
  Death: Part I lines a to d with intervals, Part II, manner, medical examiner or coroner contact,
  autopsy, tobacco, pregnancy and the injury items.
- Deterministic rules engine with 51 rules in five categories (structure 14, terms 7,
  specificity 11, manner and referral 11, checkboxes 8), each citing an NCHS document and page.
  Rules data verified on 2026-12-05.
- Findings as margin notes beside each item, with severity (error, warning, suggestion), a fix
  and a citation; a full list with "what the guidance says".
- Underlying cause as entered (lowest completed Part I line) with the NCHS definition; ICD-10
  coding stated as a coverage gap with a link to icdcodefinder.com.
- Ten synthetic before/after examples.
- Copy as worksheet text, and a print view laid out like the certificate section.
- `/learn` (principles in plain words with citations) and `/coverage` (every rule, sources with
  dates, coverage gaps, how to report a correction).
- Optional bring-your-own-key explanation (Anthropic, OpenAI, Google Gemini, OpenRouter, Ollama)
  that suggests wording and asks questions, showing exactly what is sent first.
- First-visit notice, keep-session toggle (sessionStorage only), light/dark/system themes, 3D
  causal-chain hero with a 2D fallback, support page.
