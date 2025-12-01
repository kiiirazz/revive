terraform {
  required_version = ">= 1.6.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.24"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_storage_bucket" "lab_reports_raw" {
  name          = "${var.project_id}-lab-reports-raw"
  location      = var.region
  force_destroy = false
  uniform_bucket_level_access = true
}

resource "google_storage_bucket" "lab_reports_processed" {
  name          = "${var.project_id}-lab-reports-processed"
  location      = var.region
  force_destroy = false
  uniform_bucket_level_access = true
}

resource "google_pubsub_topic" "ocr_jobs" {
  name = "ocr-jobs"
}

resource "google_pubsub_topic" "new_lab_data" {
  name = "new-lab-data"
}

resource "google_sql_database_instance" "postgres" {
  name             = "${var.project_id}-db"
  database_version = "POSTGRES_15"
  region           = var.region

  settings {
    tier = "db-custom-1-3840"
    ip_configuration {
      private_network = var.vpc_self_link
    }
    backup_configuration {
      enabled = true
    }
  }
}

resource "google_sql_database" "app" {
  name     = "longevity"
  instance = google_sql_database_instance.postgres.name
}

resource "google_sql_user" "app" {
  name     = var.db_user
  instance = google_sql_database_instance.postgres.name
  password = var.db_password
}

resource "google_service_account" "backend" {
  account_id   = "longevity-backend"
  display_name = "Longevity Backend"
}

resource "google_project_iam_member" "backend_storage" {
  project = var.project_id
  role    = "roles/storage.admin"
  member  = "serviceAccount:${google_service_account.backend.email}"
}

resource "google_project_iam_member" "backend_pubsub" {
  project = var.project_id
  role    = "roles/pubsub.publisher"
  member  = "serviceAccount:${google_service_account.backend.email}"
}

resource "google_secret_manager_secret" "openai_api_key" {
  secret_id = "openai-api-key"
  replication {
    automatic = true
  }
}

resource "google_cloud_run_service" "api" {
  name     = "longevity-api"
  location = var.region

  template {
    spec {
      service_account_name = google_service_account.backend.email
      containers {
        image = var.backend_image
        env {
          name  = "DATABASE_URL"
          value = var.database_url
        }
        env {
          name  = "GCS_RAW_BUCKET"
          value = google_storage_bucket.lab_reports_raw.name
        }
        env {
          name  = "GCS_PROCESSED_BUCKET"
          value = google_storage_bucket.lab_reports_processed.name
        }
        env {
          name  = "PUBSUB_OCR_TOPIC"
          value = google_pubsub_topic.ocr_jobs.name
        }
        env {
          name  = "PUBSUB_LAB_DATA_TOPIC"
          value = google_pubsub_topic.new_lab_data.name
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
}

