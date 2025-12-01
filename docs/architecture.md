# Longevity MVP Architecture

## Backend (longevity-backend/)

- TypeScript + Express API deployed on Cloud Run.
- PostgreSQL (Cloud SQL) using Kysely ORM.
- Google Cloud Storage for lab report blobs.
- Pub/Sub topics coordinate OCR and AI insight jobs.
- Google Vision + pdf-parse for OCR, OpenAI GPT-4o-mini for insights.

### Services

| Service | Responsibilities |
| --- | --- |
| Auth | Registration, login, token refresh, logout, JWT issuance |
| Profile | Demographics, health goals, consent management |
| Subscriptions | Apple receipt verification, entitlement checks |
| Lab Reports | Uploads to GCS, metadata, biomarker extraction |
| Biomarkers | Timeline + summary queries with unit normalization |
| Wearables | Apple Health sync ingestion + aggregation |
| Insights | AI reasoning, recommendations, dismissals |

## iOS (longevity-ios/)

- SwiftUI app targeting iOS 16.
- MVVM with feature folders, dependency-injected `APIClient`.
- Keychain storage for tokens, local caching for offline.
- HealthKit manager scaffold for Apple Health sync.
- Features: Auth, onboarding, lab uploads (Photos/File importer), biomarker charts, insights feed, profile, wearables settings.

## Infrastructure (infra/)

- Terraform modules for Cloud Storage, Pub/Sub, Cloud SQL, IAM, Cloud Run.
- Secrets managed via Secret Manager.
- CI/CD can push container images to Artifact Registry and redeploy Cloud Run.

## OCR Pipeline

1. User uploads PDF via `/lab-reports/upload`.
2. File stored in `lab-reports-raw` bucket, record created, Pub/Sub `ocr-jobs` message emitted.
3. OCR worker downloads PDF, extracts text (pdf-parse or Vision API), maps biomarkers, normalizes units.
4. Results persisted to `user_biomarker_values`, report status updated, `new-lab-data` event triggers AI insights.

## AI Insights

- Insight worker aggregates profile, biomarkers, wearable summaries.
- Structured JSON prompts enforce non-diagnostic tone, disclaimers.
- Insights + recommendations persisted for the feed and alerts.

