# API Overview

## Authentication

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Create account (email + password). Returns user + tokens. |
| POST | `/api/v1/auth/login` | Exchange credentials for tokens. |
| POST | `/api/v1/auth/refresh` | Refresh tokens using refresh token. |
| POST | `/api/v1/auth/logout` | Revoke refresh token. |

## Profile

- `GET /api/v1/profile` – fetch demographics.
- `PUT /api/v1/profile` – update demographics/goals.
- `GET /api/v1/profile/consents` – current consent flags.
- `PUT /api/v1/profile/consents` – update consent flags.

## Subscriptions

- `POST /api/v1/subscriptions/verify-receipt` – send Apple receipt, verify via App Store, update entitlements.
- `GET /api/v1/subscriptions/status` – current tier, expiration, active flag.

## Labs & Biomarkers

- `POST /api/v1/lab-reports/upload` – multipart upload of PDF/image (requires `pro` tier).
- `GET /api/v1/lab-reports` – list lab reports per user.
- `GET /api/v1/lab-reports/:id` – metadata + biomarkers extracted.
- `GET /api/v1/biomarkers` – canonical biomarker directory.
- `GET /api/v1/biomarkers/summary` – latest biomarker snapshot.
- `GET /api/v1/biomarkers/:marker/timeline` – timeline data points (requires `pro`).

## Wearables

- `POST /api/v1/wearables/apple-health/sync` – ingest HealthKit payload.
- `GET /api/v1/wearables/apple-health/summary` – aggregated metrics for dashboards.

## Insights

- `GET /api/v1/insights` – AI-generated insights feed.
- `GET /api/v1/insights/recommendations` – actionable recommendations.
- `POST /api/v1/insights/generate` – trigger new insights (requires `pro`).
- `POST /api/v1/insights/:id/dismiss` – archive an insight.

