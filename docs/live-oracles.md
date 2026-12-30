# Live oracle screening


`GET /api/oracle/live?district=Barmer` and `POST /api/oracle/verify` fetch real provider readings, with source URLs, measurement dates and explicit unavailable status. Rain is from NASA POWER where a recent complete period is available, otherwise Open-Meteo model estimates; temperature and shallow-soil moisture are Open-Meteo estimates; vegetation is a quality-filtered NASA MODIS 16-day composite via ORNL DAAC. The sources are not four independent government or farm-level sensors. Quorum is a prototype, equally weighted rule vote; all four readings must be available, at least three agree, and the primary trigger must be satisfied. Cyclone claims remain on hold pending official storm verification. Thresholds and sample payout calculations are illustrative, not an insurer's terms. Enrollment, transaction execution and payments remain simulated. Provider downtime or stale data never becomes a synthetic reading or an approved claim. MODIS composites are not instantaneous; date and pixel quality filtering apply.

If MODIS is unavailable, the engine also attempts an independently acquired cloud-screened Sentinel-2 L2A point reading through the Microsoft Planetary Computer public STAC and pixel API. It rejects uncalibrated or cloud-affected pixels.

## Redesigned public research experience

The public site now centers on farm conditions, live claim screening, methodology and local receipt checksum verification. The legacy simulated site pages redirect to the relevant current tools; mock API endpoints are retired via HTTP 410. Legacy code remains in source history and regression tests. No bank details are requested. A claim check without explicit sample coverage does not estimate any payout. Receipt payloads contain the real source snapshot and transparent screening decision; SHA-256 detects changes relative to the saved hash, not source authenticity or blockchain finality.

Sentinel-2 pixel requests repeat the assets parameter for each band and use the STAC calibration scale/offset and scene classification. The most recent valid observation is selected. Both vegetation alternatives and independently retrieved NASA POWER vs Open-Meteo precipitation are visible; daily weather series use the same recent Open-Meteo response. These are four signals, not four independent source institutions, and they are district reference points rather than farm-scale verification.

Official IMD APIs returned HTTP 401 in testing; legacy unauthenticated endpoints returned HTTP 404. NASA GPM and SMAP point-data ingestion, official land and identity verification, insurer policy issuance and settlement integrations are not represented as working until actual authorized access and verification exist.

## Reliability and receipt update
The current API gateway deduplicates in-flight fetches and caches accepted complete snapshots for 5 minutes, partial snapshots for 45 seconds. A 429/503 response explicitly asks the client to retry rather than fabricating evidence. Receipts include separate assessment and snapshot timestamps. Optional ES256 signatures require a privately configured signing key; the verifier fetches only the public key. See the current README for expanded reference locations and language coverage.
