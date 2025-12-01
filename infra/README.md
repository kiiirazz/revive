## GCP Infrastructure

This Terraform stack provisions the core services for the Longevity MVP:

- Cloud Storage buckets for raw and processed lab reports.
- Cloud SQL PostgreSQL instance for transactional data.
- Pub/Sub topics for OCR processing and downstream insights jobs.
- Service account + IAM bindings for the backend.
- Cloud Run service wired with environment variables.

### Usage

```bash
cd infra
terraform init
terraform plan -var project_id=YOUR_PROJECT \
               -var vpc_self_link=projects/PROJECT/global/networks/default \
               -var db_user=longevity \
               -var db_password=changeme \
               -var backend_image=gcr.io/PROJECT/longevity:latest \
               -var database_url=postgresql://user:pass@host:5432/longevity
terraform apply
```

Secrets (JWT keys, OpenAI key, Apple shared secret) should be managed via Google Secret Manager and injected into Cloud Run using environment variables or Secret volumes.

