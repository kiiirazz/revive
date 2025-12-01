# Longevity App Monorepo

This repository hosts the MVP implementation of a subscription-based longevity and wellness platform. It contains:

- `longevity-backend/` – Node.js/TypeScript API with modular services (auth, profiles, labs, wearables, AI insights).
- `longevity-ios/` – SwiftUI mobile client following a feature-oriented structure with MVVM view models.
- `infra/` – Infrastructure-as-code definitions for the Google Cloud Platform environment (storage, databases, Pub/Sub, Cloud Run).
- `docs/` – Supplemental documentation (API contracts, data models, operations playbooks).

## Project Quick Start

```bash
# Install dependencies
cd longevity-backend && npm install

# Run backend in watch mode
npm run dev

# Generate the iOS project (requires XcodeGen) and open it in Xcode
cd ../longevity-ios
xcodegen generate
open LongevityApp.xcodeproj
```

Refer to `docs/architecture.md` and the `infra/` directory for deeper implementation details, deployment instructions, and environment configuration.

