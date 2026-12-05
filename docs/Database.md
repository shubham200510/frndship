SameVibe Pods Database Plan

1. Database Stack

Primary database:
• PostgreSQL 16

Extensions:
• PostGIS for approximate location queries
• pgcrypto for UUID helpers and hashing support where needed

Cache and queues:
• Redis

File storage:
• S3 or Cloudflare R2

ORM:
• Prisma

2. Database Principles

1. Store minimum personal data.
2. Never store exact live location.
3. Encrypt sensitive fields.
4. Every user-scoped query must check ownership.
5. Every payment workflow must be idempotent.
6. Reports and moderation decisions must be audited.
7. Deleted accounts follow a 30-day grace period before permanent removal.
8. No under-18 accounts.

3. Planned Migration Sequence

001_extensions_and_users.sql
• enable PostGIS
• enable pgcrypto
• users
• devices
• auth_sessions
• mfa_factors
• oauth_accounts
• audit_logs base table

002_profiles_and_location_privacy.sql
• profiles
• onboarding_answers
• availability
• user_locations
• trust_levels
• location privacy constraints

003_pods_and_meetups.sql
• pods
• pod_members
• meetup_sessions
• venues
• hosts
• continuation_choices
• third_meetup_confirmations

004_bookings_payments_and_bonds.sql
• bookings
• payments
• razorpay_events
• refunds
• reliability_bonds
• idempotency_keys

005_chat_notifications_and_contacts.sql
• pod_messages
• message_reads
• mutual_contact_consents
• notification_preferences
• push_tokens

006_safety_reports_and_moderation.sql
• reports
• blocks
• moderation_cases
• moderation_actions
• safety_freezes
• incident_notes

007_data_rights_and_retention.sql
• data_export_requests
• deletion_requests
• consent_records
• retention_jobs

008_admin_and_ops.sql
• admin_roles
• host_assignments
• venue_contacts
• operational_notes

4. Core Tables

users:
• id
• phone_hash
• phone_enc
• email
• password_hash
• trust_level
• status
• created_at
• deleted_at

devices:
• id
• user_id
• device_key
• platform
• push_token
• integrity_status
• last_seen_at

auth_sessions:
• id
• user_id
• device_key
• family_id
• refresh_hash
• expires_at
• revoked_at
• created_at

mfa_factors:
• id
• user_id
• secret_enc
• backup_code_hashes
• verified_at
• created_at

profiles:
• id
• user_id
• display_name
• birth_year
• moved_in_months_ago
• city
• zone_label
• languages
• battery_mode
• activity_preferences
• spend_band
• travel_radius_km
• gender_comfort
• alcohol_free
• friendship_only
• vibe_summary
• updated_at

availability:
• id
• user_id
• weekday
• slot

user_locations:
• id
• user_id
• geohash
• zone_label
• approx_point
• updated_at

pods:
• id
• city
• zone_label
• weekday
• slot
• capacity
• price_inr
• status
• created_at

pod_members:
• id
• pod_id
• user_id
• role
• continuation_choice
• joined_at

meetup_sessions:
• id
• pod_id
• sequence
• venue_id
• host_id
• start_at
• end_at
• reveal_at
• status

venues:
• id
• name
• city
• zone_label
• geohash
• min_spend_inr
• accessibility_notes
• contact_enc
• status

bookings:
• id
• user_id
• meetup_session_id
• amount_inr
• bond_inr
• status
• idempotency_key
• gateway_ref
• checked_in_at
• created_at

payments:
• id
• booking_id
• provider
• provider_order_id
• provider_payment_id
• amount_inr
• currency
• status
• raw_event_hash
• created_at

razorpay_events:
• id
• event_id
• event_type
• idempotency_key
• processed_at
• payload_hash

refunds:
• id
• booking_id
• payment_id
• amount_inr
• reason
• status
• provider_ref
• created_at

reports:
• id
• reporter_id
• target_user_id
• pod_id
• reason
• details
• status
• created_at

blocks:
• id
• blocker_id
• blocked_user_id
• reason
• created_at

moderation_cases:
• id
• report_id
• assigned_to
• status
• severity
• decision
• created_at
• closed_at

audit_logs:
• id
• actor_id
• action
• entity_type
• entity_id
• metadata
• ip_hash
• created_at

5. Location Privacy Model

The app may receive a raw GPS fix from the device only after the user gives permission and taps an action.

The API must immediately convert the raw fix into an approximate cell.

Store:
• approximate geohash
• approximate PostGIS point
• zone label
• timestamp

Do not store:
• exact latitude
• exact longitude
• background trail
• location history timeline

Discovery queries must return:
• aggregate counts
• distance bands
• open Pod list

Discovery queries must never return:
• user coordinates
• exact distance between users
• individual map pins
• live movement

6. Ownership and Access Rules

Every user-owned table must include user_id.

Every Pod-owned table must include pod_id.

Every booking must include user_id and meetup_session_id.

Every report must include reporter_id and target_user_id.

Every API query must check:
• authenticated user id
• required trust level
• ownership or membership
• safety restrictions

Admin queries must check:
• admin role
• MFA status
• audit logging

7. Idempotency Rules

Use idempotency keys for:
• booking creation
• payment order creation
• webhook processing
• refunds
• reliability bond release
• cancellation processing
• notification jobs

Idempotency table fields:
• id
• key
• scope
• user_id
• request_hash
• response_hash
• status
• created_at
• expires_at

Same key with same request:
• return stored result

Same key with different request:
• reject as conflict

8. Safety Data Rules

Reports are private.

A report must not reveal the reporter to the target user.

A block must prevent future matching.

A serious report must freeze affected repeat pairing until review.

Moderation decisions must be logged.

AI summaries can be stored, but the human decision must be stored separately.

9. Storage Buckets

Public bucket:
• approved public event assets only
• licensed venue images only
• no ID documents
• no private user media

Private bucket:
• verification selfies if later needed
• report attachments
• refund proof
• host documents
• audit exports

Access rules:
• private files use signed URLs
• short expiry only
• never expose private bucket URLs publicly
• strip EXIF metadata before storage

10. Data Retention

OTP records:
• Redis only
• expire after 5 minutes

Refresh token records:
• expire after 30 days unless revoked earlier

Location:
• only latest approximate area
• user can clear it

Reports:
• retained for safety and legal reasons
• restricted admin access

Deleted accounts:
• soft delete first
• 30-day grace period
• permanent deletion job after grace period unless legal hold exists

Audit logs:
• append only
• restricted admin access

11. Analytics Tables

Product metrics must be calculated without exposing private user data.

Important metrics:
• eligible offers
• paid bookings
• first meetup check-ins
• second meetup paid repeats
• third meetup confirmations
• Verified Third Meetup Rate
• no-show rate
• refund rate
• safety report rate
• acquisition source conversion

Do not store unnecessary tracking data.

Do not use behavioral ad trackers inside the app.