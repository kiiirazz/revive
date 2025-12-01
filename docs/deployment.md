# Deployment Playbook

## Backend (Cloud Run)

1. Build Docker image:
   ```bash
   cd longevity-backend
   DOCKER_BUILDKIT=1 docker build -t gcr.io/$PROJECT_ID/longevity-api:$(git rev-parse --short HEAD) .
   ```
2. Push to Artifact Registry / GCR.
3. Deploy via Cloud Run:
   ```bash
   gcloud run deploy longevity-api \
     --image gcr.io/$PROJECT_ID/longevity-api:TAG \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars "$(cat env/production.env)"
   ```
4. Run `terraform apply` inside `infra/` to provision/refresh infra.
5. Rotate secrets via Secret Manager and reference them in Cloud Run.

## iOS App

1. `cd longevity-ios && xcodegen generate`.
2. Open `LongevityApp.xcodeproj`, set signing team + bundle id.
3. Configure StoreKit 2 products in App Store Connect.
4. Update `OnboardingFlow` paywall copy if pricing changes.
5. Archive → Distribute via Xcode Organizer to TestFlight/App Store.
6. Provide reviewer account + sample receipt in App Review notes.

