# Security Policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Use GitHub's
[private vulnerability reporting](https://docs.github.com/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)
on this repository ("Security" tab → "Report a vulnerability"). We aim to acknowledge reports
within 72 hours.

Never include real API keys or details of a real death in a report. Use test keys and the
bundled synthetic examples.

## Supported versions

Only the latest release on `main` receives security fixes.

## Architecture

CauseChainLens is a **static site with no backend**. There is no CauseChainLens server that could
receive, log or proxy worksheets or keys.

| Data                            | Where it lives                                                             |
| ------------------------------- | -------------------------------------------------------------------------- |
| Worksheet entries and findings  | Memory of the current tab only.                                            |
| Keep this session (opt-in, off) | sessionStorage (`causechainlens.session.v1`), removed when the tab closes. |
| Preferences                     | localStorage (`causechainlens.settings.v1`), no worksheet text, no keys.   |
| First-visit notice dismissed    | localStorage (`causechainlens.notice.v1`).                                 |
| API keys                        | Encrypted, see below.                                                      |

The worksheet has no fields for decedent identifiers (name, date of birth, SSN, address, dates of
death or injury).

## How API keys are handled (BYOK)

| Step          | What happens                                                                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Device key    | On first save, Web Crypto generates a random **AES-GCM 256-bit** key, created **non-extractable** and stored as a `CryptoKey` in IndexedDB. Scripts can encrypt/decrypt with it but never read its bytes. |
| Saving a key  | Encrypted with a fresh random 96-bit IV; only `{iv, ct}` is written to localStorage (`causechainlens.apiKeys.v1`).                                                                                        |
| Using a key   | Decrypted in memory for the duration of one request and sent **directly from the browser** to the selected provider. It is never put in React state or logs.                                              |
| Removing keys | "Remove all keys" deletes the ciphertext **and the device key**, so old ciphertext can never be decrypted.                                                                                                |

### What this protects against, and what it does not

- Keys and worksheets are never sent to CauseChainLens infrastructure.
- Copying localStorage alone does not reveal keys.
- The Content Security Policy in `render.yaml` limits `connect-src` to this origin, the provider
  APIs and localhost Ollama, reducing what an injected script could reach.
- Malicious code running **in the CauseChainLens origin** (a compromised dependency, or a browser
  extension with page access) could use the device key exactly as the app does. Encryption at
  rest is defence in depth, not a sandbox.
- Anyone with access to your unlocked browser profile can use your saved keys.
- Prefer provider keys with spending limits.

## What the optional AI explanation sends

Only when the user presses Explain: the structured worksheet (Part I, Part II, items, age shown as
"90 or older" above 90) and the checker's findings, plus fixed instructions. The item 43 injury
description is excluded unless the user opts in. The exact payload is shown before sending.

## Content Security Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self' https://api.anthropic.com https://api.openai.com
  https://generativelanguage.googleapis.com https://openrouter.ai
  http://localhost:11434 http://127.0.0.1:11434;
worker-src 'self' blob:;
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

`'unsafe-inline'` for scripts is required by the inline bootstrap scripts of a static Next.js
export and the theme script.
