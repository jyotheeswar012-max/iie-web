<p align="center">
  <a href="https://iie-web-yono.vercel.app/">
    <img src="docs/readme/hero.svg" alt="AgroShield — evidence from the land, clarity in the decision. Four environmental signals: rainfall, temperature, soil moisture and NDVI." width="100%" />
  </a>
</p>

<h1 align="center">AgroShield <sub>· Invisible Insurance Engine</sub></h1>

<p align="center"><strong>An explainable, evidence-first crop-insurance research prototype for understanding how environmental observations can inform parametric screening.</strong></p>

<p align="center">
  <a href="https://iie-web-yono.vercel.app/"><strong>Explore the live prototype</strong></a>
  · <a href="https://iie-web-yono.vercel.app/demo">Try a screening</a>
  · <a href="#architecture">Architecture</a>
  · <a href="#run-locally">Run locally</a>
</p>

<p align="center">
  <a href="https://github.com/jyotheeswar012-max/iie-web/actions/workflows/quality.yml"><img alt="Quality workflow" src="https://github.com/jyotheeswar012-max/iie-web/actions/workflows/quality.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/jyotheeswar012-max/iie-web/actions/workflows/live-health.yml"><img alt="Live source checks workflow" src="https://github.com/jyotheeswar012-max/iie-web/actions/workflows/live-health.yml/badge.svg?branch=main" /></a>
  <img alt="Research prototype" src="https://img.shields.io/badge/Scope-Research%20prototype-315B49?style=flat-square" />
</p>

---

## Why AgroShield exists

Agricultural risk is difficult to assess when evidence is fragmented between weather observations, satellite imagery and manual processes. AgroShield explores a different approach: **make the evidence, rules, uncertainty and decision trail visible from the start.**

The system retrieves environmental observations for supported Indian district reference points, evaluates an explicit rule quorum and records the result in a downloadable, locally verifiable receipt. It is an academic research system, **not an insurer, official farm-level loss assessment or payment service.**

| **17** district reference points | **4** environmental signals | **3 of 4** minimum rule agreement | **3** interface languages |
|:---:|:---:|:---:|:---:|
| Across six Indian states | Rainfall · Temperature · Soil moisture · NDVI | All four readings valid; primary trigger required | English · Hindi · Telugu (core controls) |

[![AgroShield district dashboard for Warangal with four dated environmental readings, weather timeline and independent source comparisons.](docs/readme/dashboard-preview.jpg)](https://iie-web-yono.vercel.app/dashboard)

<sub>Live district dashboard screenshot captured on 31 December 2026. It preserves the providers’ original observation dates and visibly reports an unavailable MODIS reading. These are reference-point observations, not an individual farm assessment.</sub>

## Follow the evidence

| Step | What happens |
|:--|:--|
| **01 — Observe** | Choose a supported district reference point; explore recent environmental conditions with source and measurement timestamps. |
| **02 — Screen** | Select drought, flood, heatwave or cyclone. The engine evaluates deterministic, equally weighted rules against the retrieved readings. |
| **03 — Explain** | View each rule's result, available inputs and the final research-only screening outcome; missing evidence or cyclone verification puts the decision on hold. |
| **04 — Record** | Download a SHA-256 evidence receipt or keep a removable local assessment history in your browser. |
| **05 — Verify** | Check a receipt's checksum locally and, if the deployment provides an issuer signature/public key, verify its ES256 signature. |

> **Explore the demo:** Open [District dashboard](https://iie-web-yono.vercel.app/dashboard), choose Warangal, inspect the source timestamps, then run a [drought screening](https://iie-web-yono.vercel.app/demo). Download its evidence receipt and open the [local verifier](https://iie-web-yono.vercel.app/flow). No identity, bank details or actual policy are needed.

## The product experience

| Page | Explore |
|:--|:--|
| [**Project overview**](https://iie-web-yono.vercel.app/) | The problem, research purpose and experience. |
| [**District dashboard**](https://iie-web-yono.vercel.app/dashboard) | Maps, daily condition histories and district comparison. |
| [**Claim screening**](https://iie-web-yono.vercel.app/demo) | Four-rule evidence panel, screening outcome, local history and receipts. Core controls available in English, Hindi and Telugu. |
| [**Sources & methodology**](https://iie-web-yono.vercel.app/sources) | Original provider details, measurement limitations, rule assumptions and transparency. |
| [**Receipt verifier**](https://iie-web-yono.vercel.app/flow) | Device-local checksum verification and optional public-key signature verification. |

## Four environmental signals

| Signal | Data provider | What it represents |
|:--|:--|:--|
| 🌧️ Rainfall | [Open-Meteo](https://open-meteo.com/) + [NASA POWER](https://power.larc.nasa.gov/) comparison when available | Seven completed days of modelled/reanalysis precipitation. |
| 🌡️ Temperature | [Open-Meteo](https://open-meteo.com/) | Recent model-estimated temperature, not an individual field sensor. |
| 💧 Soil moisture | [Open-Meteo](https://open-meteo.com/) | Near-surface model-estimated soil moisture. |
| 🌱 NDVI | [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com/) / [ORNL DAAC](https://daac.ornl.gov/) | Cloud-screened Sentinel-2 or quality-filtered NASA MODIS observation; most recent acceptable result selected. |

**The distinction matters:** four signals are not four independent institutions, district reference points are not farm boundaries or district-wide averages, and vegetation stress is not proof of crop loss. Every usable observation retains its source and date. No missing reading is replaced by synthetic data.

<details>
<summary><strong>Coverage geography</strong> · 17 supported reference points</summary>

| State | Reference points |
|:--|:--|
| Andhra Pradesh | Anantapur, Tirupati, Kurnool, Visakhapatnam |
| Telangana | Warangal, Khammam, Nalgonda, Karimnagar, Nizamabad, Mahabubnagar, Adilabad |
| Rajasthan | Barmer, Jodhpur |
| Maharashtra | Latur, Nashik |
| Odisha | Puri |
| Punjab | Ludhiana |

Some Telangana reference points use the [Statistical Year Book 2015](https://telangana.gov.in/wp-content/uploads/2023/05/Statistical-Year-Book-2015.pdf#page=461); Andhra Pradesh points use [Ministry of Earth Sciences station coordinates](https://www.moes.gov.in/sites/default/files/LS-English-5419-05042023.pdf#page=2). The map footprint is a research selection, not national insurance coverage.
</details>

## A decision you can inspect

The engine uses transparent, equally weighted **rule votes**, not a trained probability-of-loss model.

```mermaid
flowchart TD
    A["Four retrieved environmental readings"] --> B{"All four valid?"}
    B -->|No| H["Hold · missing evidence"]
    B -->|Yes| C{"Cyclone event?"}
    C -->|Yes| I["Hold · independent event verification"]
    C -->|No| D{"At least 3 of 4 rules match<br/>and primary trigger is met?"}
    D -->|No| J["Screening conditions not met"]
    D -->|Yes| K["Prototype screening conditions met"]
    H --> R["Evidence receipt"]
    I --> R
    J --> R
    K --> R
    classDef hold fill:#f5e7cc,stroke:#947543,color:#3f321c
    classDef result fill:#dfead9,stroke:#52735b,color:#193529
    class H,I,J hold
    class K,R result
```

The quorum threshold of 75% describes **rule agreement**, not calibrated predictive confidence or a probability of loss. Thresholds are research assumptions, not insurer terms. A cyclone always requires independent event verification. The standard interface supplies no coverage and calculates no payout; explicit illustrative API coverage uses coverage × affirmative vote share × 50% only when screening conditions are met. No real claim approval, transfer or settlement occurs.

## Architecture

```mermaid
flowchart LR
    U["Browser<br/>Next.js workspace"] --> G["Validated, bounded<br/>oracle gateway"]
    G --> C["Deduplicated<br/>short-lived cache"]
    C --> M["Open-Meteo"]
    C --> N["NASA POWER"]
    C --> S["Sentinel-2 / MODIS"]
    C --> Q["Transparent<br/>rule engine"]
    Q --> R["SHA-256 receipt"]
    Q --> K["Optional ES256<br/>issuer signature"]
    R --> B[("Device-local<br/>IndexedDB")]
    K --> B
    B --> V["Local verifier"]
    V --> P["Public issuer key"]
    classDef app fill:#193e31,stroke:#a6c98c,color:#fff5db
    classDef data fill:#e4ead7,stroke:#6c957e,color:#193e31
    class U,G,Q,R,K,V app
    class M,N,S,C,B,P data
```

| Layer | Technology and design |
|:--|:--|
| Interface | Next.js App Router, React, TypeScript, Tailwind CSS, Recharts, Framer Motion |
| Provider gateway | Server-side Next.js route handlers, input validation, bounded concurrency, per-instance rate limits |
| Environmental data | Open-Meteo, NASA POWER MERRA-2, Sentinel-2 and MODIS NDVI alternatives |
| Rules | Four equally weighted, explainable condition checks; no automatic cyclone approval |
| Receipts | SHA-256 content checksum, optional ECDSA P-256 (ES256) issuer signature |
| Storage | Browser-local IndexedDB; downloadable and removable evidence records |
| Deployment and checks | Vercel, Node.js test runner, Playwright, axe, GitHub Actions |

Duplicate provider requests share a fetch. Complete snapshots are cached for five minutes; partial snapshots for 45 seconds. Retrieval and measurement timestamps remain separate. A multi-instance deployment would need shared rate limiting or edge protection.

### Receipts, not an immutable ledger

A SHA-256 checksum detects a mismatch against the saved hash. It **does not authenticate the issuer**, prove source truth or establish blockchain finality.

If an issuer private key is securely configured, the server also signs the receipt using ES256. The local verifier obtains only the public key when needed. History stays in the browser, and deleting browser data removes local records. No identity or bank details are requested; no receipt files are uploaded during local verification.

## API · try the public research endpoints

```bash
# Check application and signer status
curl https://iie-web-yono.vercel.app/api/health

# Fetch environmental observations
curl 'https://iie-web-yono.vercel.app/api/oracle/live?district=Warangal'

# Run research screening, without coverage or payout
curl -X POST https://iie-web-yono.vercel.app/api/oracle/verify \
  -H 'Content-Type: application/json' \
  -d '{"district":"Warangal","event_type":"drought"}'

# Fetch the optional issuer's public verification key
curl https://iie-web-yono.vercel.app/api/receipt/key
```

Other legacy API paths are retired (HTTP 410), and previously simulated views redirect to the current research tools. Legacy simulation and ML code is retained for historical regression tests only, not presented as live decision infrastructure.

## Run locally

**Requirements:** Node.js 22 or newer, npm and Git.

```bash
git clone https://github.com/jyotheeswar012-max/iie-web.git
cd iie-web
npm ci
npm run dev
```

Open **http://localhost:3000**. The default prototype does not require a paid data service or signing key. Live-source availability may vary.

<details>
<summary><strong>Optional issuer signing</strong> · research integrity configuration</summary>

Generate an issuer key **on a trusted machine**, then store the resulting private value securely in the deployment's secret manager.

```bash
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 |
  openssl pkcs8 -topk8 -nocrypt -outform DER | base64 | tr -d '\n'
```

Set `AGROSHIELD_RECEIPT_PRIVATE_KEY` on Vercel (never commit the value or use a `NEXT_PUBLIC_` prefix). Check `/api/health` for signing status. Without an issuer key, receipts are explicitly checksum-only. Key rotation requires retaining accessible prior public keys for historic signatures.
</details>

## Test and validate

```bash
npm test
npm run typecheck
npm run lint
npm run audit
npm run build
npx playwright install chromium
npm run test:e2e
```

The automated workflow checks API regressions, gateway behavior, rules, types, lint, dependencies, production build, accessibility landmarks and responsive layouts. Scheduled live-source checks distinguish external provider failure from application uptime.

## Research scope and next steps

| Implemented in the research prototype | Required for real-world insurance operation |
|:--|:--|
| Environmental reference-point screening | Calibrated farm-level observations and independently validated loss labels |
| Deterministic rule agreement and source evidence | Official policy terms, insurer approval and actuarial validation |
| Browser-local history and verifiable receipts | Consented identity/land verification, authenticated persistence and signer key lifecycle |
| Provider validation and bounded gateway | Shared production rate limiting, authorized data access and operational monitoring |
| Research-only screening | Regulated insurer decision and authorized banking/settlement integration |

No live KYC, farm ownership validation, insurer decision, banking or blockchain settlement is connected. No payout-time promise or model-accuracy claim is made without real validation.

## Project documentation

- [Architecture and trust boundaries](ARCHITECTURE.md)
- [Live data methodology](docs/live-oracles.md)
- [Operational status](UPGRADE_STATUS.md)
- [Changelog](CHANGELOG.md)

---

<p align="center"><strong>Built by Jyotheeswar Reddy</strong><br />
  <a href="https://iie-web-yono.vercel.app/">Live prototype</a> · <a href="https://github.com/jyotheeswar012-max">GitHub profile</a><br />
  <sub>Academic crop-insurance research · transparent environmental evidence · no actual insurance or financial transactions.</sub>
</p>
