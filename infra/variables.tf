variable "project_id" {
  description = "GCP project id"
  type        = string
}

variable "region" {
  description = "Primary region"
  type        = string
  default     = "us-central1"
}

variable "vpc_self_link" {
  description = "VPC network self link used for private Cloud SQL"
  type        = string
}

variable "db_user" {
  type        = string
  description = "Database username"
}

variable "db_password" {
  type        = string
  description = "Database password"
  sensitive   = true
}

variable "backend_image" {
  type        = string
  description = "Container image for Cloud Run"
}

variable "database_url" {
  type        = string
  description = "Postgres connection string"
  sensitive   = true
}

