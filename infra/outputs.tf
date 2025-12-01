output "raw_bucket" {
  value = google_storage_bucket.lab_reports_raw.name
}

output "processed_bucket" {
  value = google_storage_bucket.lab_reports_processed.name
}

output "cloud_run_url" {
  value = google_cloud_run_service.api.status[0].url
}

