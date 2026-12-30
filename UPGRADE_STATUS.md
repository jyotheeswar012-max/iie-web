# Operational status

| Capability | Current scope |
|---|---|
| Real provider monitoring | Open-Meteo, NASA POWER, Sentinel-2 and MODIS; provider outages explicitly reported |
| District footprint | 17 reference points |
| Receipt history | Browser-local IndexedDB, downloadable and removable |
| Receipt integrity | SHA-256, optional ES256 configured via secret |
| API protection | Bounded per-instance concurrency, deduplication, short TTL, rate limit |
| Language | English, Hindi, Telugu on main screening controls and rule outcomes; original technical source evidence remains in English |
| CI | Build, tests, typecheck, lint, dependency audit and browser checks |
| Live health check | Scheduled GitHub workflow. Provider outage flags the workflow separately from app liveness |
| Real claims, KYC, payment | Not implemented; legacy simulation retired |

For actual production operation, configure a shared rate limiter, secure persistent backend and signer key lifecycle, obtain official access and calibrated policy thresholds. No real insurance or financial transaction is performed.
