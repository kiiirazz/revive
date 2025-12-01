# Database Schema (PostgreSQL)

## users

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid (PK) | |
| email | citext unique | lower-cased |
| password_hash | text | bcrypt hash |
| role | text | `user`, `admin`, `coach` |
| email_verified | boolean | |
| refresh_token_hash | text | SHA256 refresh token |
| last_login_at | timestamptz | |
| created_at / updated_at | timestamptz | |

## user_profiles

- `user_id` FK → users.id
- `age`, `sex`, `height_cm`, `weight_kg`
- `goals` text[]
- `health_conditions` text[]
- `consent_data_sharing`, `consent_wearables`

## subscriptions

- `user_id` FK
- `tier` (`basic`|`pro`|`coach`)
- `status` (`active`|`inactive`|...)
- `apple_original_transaction_id`
- `apple_latest_receipt`
- `expires_at`

## lab_reports

- `user_id` FK
- `sample_date`
- `lab_name`
- `status`
- `file_url`

## biomarkers

- `canonical_name`
- `category`
- `default_unit`
- `unit_options` text[]
- `reference_range_min`, `reference_range_max`

## user_biomarker_values

- `user_id`
- `biomarker_id`
- `value`, `unit`, `normalized_value`
- `flag`
- `lab_report_id`
- `measured_at`

## wearable_connections

- `user_id`
- `provider`
- `access_token_encrypted`
- `refresh_token_encrypted`

## health_metrics

- `metric_type`
- `value`, `unit`
- `recorded_at`
- `source`

## insights / recommendations

- Insight: `type`, `title`, `content`, `priority`, `dismissed`
- Recommendation: `category`, `description`, `priority`, `status`

