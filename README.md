# AgroShield · Invisible Insurance Engine

Academic crop-insurance research prototype. Explore real environmental data, transparent district screening rules and evidence receipts. This is **not** an insurer, a farm-level loss assessment, a bank integration or a settlement service.

**[Open AgroShield](https://iie-web-yono.vercel.app/)**

## Explore

| Page | What it does |
|---|---|
| `/` | Overview of the research project |
| `/dashboard` | District conditions, maps, daily history and district comparison |
| `/demo` | Claim screening, English/Hindi/Telugu core controls, local assessment history and receipts |
| `/sources` | Provider details, rule methodology and limitations |
| `/flow` | Local checksum and optional issuer-signature verification |

## Data and decisions

- Rainfall: seven completed days, Open-Meteo model data and NASA POWER MERRA-2 comparison when available.
- Temperature and soil moisture: Open-Meteo model estimates, not individual field sensors.
- NDVI: cloud-screened Sentinel-2 data via Microsoft Planetary Computer or quality-filtered NASA MODIS composites via ORNL DAAC. The most recent acceptable observation is selected; sources and dates remain visible.
- The 17 supported district reference points are not farm boundaries or district-wide averages. New Telangana points use the [state Statistical Year Book 2015](https://telangana.gov.in/wp-content/uploads/2023/05/Statistical-Year-Book-2015.pdf#page=461); Andhra Pradesh points use [Ministry of Earth Sciences station coordinates](https://www.moes.gov.in/sites/default/files/LS-English-5419-05042023.pdf#page=2).
- Four equally weighted rule votes require all four valid readings, at least three matching rules and the primary weather trigger. Cyclones always require independent event verification. No missing observation is fabricated.
- Rule thresholds and optional illustrative amount (coverage × affirmative vote share × 50%) are **research assumptions**, not official insurance terms. The standard interface does not supply coverage and calculates no payout.
- These are four signals, **not four independent institutions**. No live KYC, land ownership, payment, insurer decision or blockchain settlement is connected.

## API

```bash
curl https://iie-web-yono.vercel.app/api/health
curl 'https://iie-web-yono.vercel.app/api/oracle/live?district=Warangal'
curl -X POST https://iie-web-yono.vercel.app/api/oracle/verify \
  -H 'Content-Type: application/json' \
  -d '{"district":"Warangal","event_type":"drought"}'
curl https://iie-web-yono.vercel.app/api/receipt/key
```

All other API paths are retired (HTTP 410) and old pages redirect to current research views. Legacy simulation and ML code remains in source control for historical regression tests only. Do not describe those endpoints as live.

## Architecture

```mermaid
flowchart LR
  U[Browser] --> W[Next.js district or claim page]
  W --> A[Bounded oracle gateway]
  A --> C[Short-lived cache]
  C --> M[Open-Meteo]
  C --> N[NASA POWER]
  C --> S[Sentinel-2 and MODIS]
  C --> Q[Transparent rules]
  Q --> R[SHA-256 receipt]
  Q --> K[Optional ES256 server signature]
  R --> B[(Device-local IndexedDB)]
  K --> B
  B --> V[Local verifier]
  V --> P[Public issuer key only]
```

Duplicate requests share a provider fetch. Complete snapshots are cached for five minutes, partial snapshots for 45 seconds. Retrieval and measurement timestamps are preserved. Each running server instance bounds concurrent requests and applies a short-window rate limit. A multi-instance deployment should additionally configure a shared rate limiter or edge firewall if handling production traffic.

Claim checks are stored in a browser-local IndexedDB database, not sent to a shared database. Users can download and remove individual records; deleting browser data removes history. No identity or bank details are requested.

Receipt signatures use ECDSA P-256 (ES256) if an issuer private key is configured. Otherwise receipts are explicitly checksum-only. The file never leaves the user's device during verification; the verifier fetches the public key if necessary. A matching hash alone does not authenticate the issuer. Key rotation requires maintaining accessible previous public keys for older signatures.

### Configure optional signing
Generate a private key on a trusted machine and keep it in the deployment's secret manager:

```bash
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 |
  openssl pkcs8 -topk8 -nocrypt -outform DER | base64 | tr -d '\n'
```

Set the resulting private value as `AGROSHIELD_RECEIPT_PRIVATE_KEY` in Vercel; never commit it or mark it NEXT_PUBLIC. Check `/api/health` for the signing status. No paid services are required for the default demo.

## Local development and checks

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run lint
npm audit
npm run build
npm run test:e2e
```

The automated workflow tests the build, dependencies, accessibility landmarks and mobile layouts. Scheduled live smoke checks distinguish upstream data availability from app uptime. See [architecture](ARCHITECTURE.md) and [operational status](UPGRADE_STATUS.md).
