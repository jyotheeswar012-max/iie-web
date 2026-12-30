# Current architecture

AgroShield is a research demonstration with a Next.js interface and a bounded, server-side provider gateway. Read the architecture diagram, API endpoints, deployment instructions and data limitations in [README.md](README.md).

## Trust boundaries
- Public clients choose one of the supported reference points, one of four events and optional illustrative coverage (strictly validated).
- A per-instance rate limiter and a bounded cache protect upstream weather and satellite requests. No synthetic fallback; timestamped partial readings are returned honestly.
- The screening result requires all four inputs, at least three rule matches and a primary trigger. A cyclone is held for independent event verification.
- A SHA-256 receipt records the exact inputs and output. Optional server ES256 signs the payload using a deployment-held private key. Browser verification fetches only the trusted public key.
- IndexedDB stores a small local assessment history, not an insurer ledger. No identities, bank transfers or official claims are processed.
- Legacy pages and APIs are redirected or retired; code persists for reference and regression tests only.

## Production prerequisites
Actual loss assessment, approved insurer terms, independent calibrated observations, consent-based farmer identity/land checks, authenticated multi-tenant persistence, shared rate limiting, key lifecycle and banking authorization are separate work. No current demo result authorizes a real payout.
