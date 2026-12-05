SameVibe Pods Security Rules

1. Security Position

SameVibe Pods handles identity, location, payments, private social intent and safety reports.

Security is part of the product, not an extra step.

The safest decision wins over the fastest growth decision.

2. Public Repository Rule

This repository is public.

Never commit:
• .env files
• real API keys
• JWT secrets
• encryption keys
• Razorpay secrets
• SMS provider secrets
• Apple private keys
• Google service account JSON
• database dumps
• real user data
• production logs

Only commit placeholders in .env.example.

If a secret is committed by mistake:
1. rotate the secret immediately
2. remove it from the repository
3. check commit history exposure
4. document the incident privately

Deleting a leaked key from a later commit is not enough. The key must be rotated.

3. Authentication Rules

Supported authentication:
• phone OTP
• Google OAuth
• Sign in with Apple
• email and password later
• TOTP MFA
• biometric local unlock

Phone OTP:
• 6 digits
• expires in 5 minutes
• maximum 3 wrong attempts
• rate limited by phone and IP
• never log OTP in production
• local development may print OTP only when SMS_PROVIDER=console

Password rule:
• use Argon2id
• never store plain passwords
• never email passwords

OAuth rule:
• use OIDC with PKCE
• Apple Sign In is required on iOS if social login is offered
• verify issuer, audience, nonce and expiry

4. Session Rules

Access token:
• JWT
• 15 minute expiry

Refresh token:
• 30 day expiry
• rotating
• device-bound
• stored hashed in the database
• reuse detection required

If refresh token reuse is detected:
• revoke the whole token family
• require login again
• audit the event

Native token storage:
• Keychain on iOS
• Keystore on Android
• expo-secure-store

Web token storage:
• prefer HttpOnly Secure SameSite cookies in production
• do not store long-lived tokens in localStorage

5. MFA Rules

TOTP MFA is required for:
• admin users
• safety reviewers
• refund approvers
• production operations

Step-up MFA is required for:
• phone number change
• password change
• account deletion
• payment refund
• safety case decision
• admin role change
• data export

Backup codes:
• generate 10 codes
• show only once
• store only hashes
• allow rotation

6. Authorization Rules

Every protected endpoint must check:
• valid session
• user status
• required trust level
• resource ownership
• Pod membership where applicable
• active safety restrictions

Do not trust a client-provided user id.

Do not trust route params alone.

Being logged in is not permission. The user must own the resource or be allowed to access it.

7. Location Privacy Rules

Never store exact location.

Never return exact location.

Never show user pins on a map.

Never show exact user-to-user distance.

Never run background location by default.

Allowed:
• one foreground location fix after permission
• approximate geohash
• zone label
• aggregate nearby count
• distance bands

Not allowed:
• exact latitude storage
• exact longitude storage
• live tracking
• hidden background tracking
• individual location history
• map pins for people

Venue reveal:
• exact venue details are revealed only after booking confirmation
• final venue details normally unlock close to the session time
• users still see neighbourhood, price and rules before booking

8. Friendship-Only Safety Rules

The product is not a dating app.

Every user must consent to friendship-only use.

Do not expose friendship participants to romantic discovery.

Do not rank people by attractiveness or popularity.

Do not allow cold DMs.

One-to-one contact is allowed only after mutual opt-in.

Blocked users must never be placed together.

A serious report must freeze repeat pairing until review.

9. AI Safety Rules

AI assists. AI is not the final authority for serious safety decisions.

AI may:
• ask onboarding questions
• extract constraints
• suggest activities
• write reason cards
• suggest icebreakers
• detect no-show risk
• summarize safety reports

AI must not:
• decide bans alone
• decide whether a report is true
• create fake compatibility percentages
• infer sensitive traits
• pressure users into meeting
• bypass hard safety rules

Reason cards must be explainable and factual.

Bad:
• "You are 87% compatible"
• "Both of you are lonely introverts"
• "This person is safe"

Good:
• "You both selected Saturday afternoon"
• "Everyone chose cafe or walk"
• "All members are comfortable with Hindi"

10. Payment Security Rules

Payments must be verified server-side.

The client cannot mark a booking as paid.

Razorpay webhooks must be signature verified.

Every webhook must be idempotent.

Every booking must have an idempotency key.

Refunds must be audited.

Reliability bond release must be traceable.

Do not store full card data.

11. File Upload Security Rules

If uploads are added, enforce:
• file type allowlist
• size limit
• malware scanning where possible
• EXIF stripping
• private bucket by default
• signed URLs for private files

Verification selfies:
• private storage only
• restricted access
• clear retention rule
• never public

Report attachments:
• private storage only
• access only for safety reviewers
• short-lived signed URLs

12. Rate Limiting Rules

Rate limit:
• OTP send
• OTP verify
• login
• refresh token
• profile updates
• location updates
• booking creation
• payment verification
• report creation
• public enquiry forms

Use stricter limits for:
• unauthenticated routes
• payment routes
• safety routes
• admin routes

13. Data Protection Rules

Follow data minimization. Collect only what is needed.

The user must be able to:
• request data export
• request account deletion
• clear approximate location
• revoke sessions
• block another user
• report safety concerns

Under-18 users are not allowed in the product.

DPDP-aligned principles:
• clear consent
• purpose limitation
• data minimization
• secure processing
• deletion path
• human contact for grievances

14. Admin Security Rules

Admin access requires:
• verified account
• MFA
• role assignment
• audit logging

Admin actions to audit:
• user lookup
• booking refund
• safety case view
• report decision
• account restriction
• Pod cancellation
• venue change
• host assignment
• data export

Admin pages must not be cached.

Admin sessions must have stricter expiry.

15. Logging Rules

Never log:
• OTP
• passwords
• refresh tokens
• raw phone numbers
• exact coordinates
• payment secrets
• full webhook payloads with sensitive data
• private report details in general logs

Allowed logs:
• request id
• user id
• action name
• status
• timestamp
• hashed IP where needed
• sanitized metadata

16. Incident Rules

Safety incident:
1. freeze affected repeat pairing
2. preserve audit logs
3. restrict access to report details
4. assign a human reviewer
5. record decision and reason
6. notify affected users carefully
7. review root cause before another affected meetup

Security incident:
1. revoke affected sessions
2. rotate affected secrets
3. preserve logs
4. patch root cause
5. document privately
6. notify users if required

17. Mandatory Security Tests

When code exists, automated tests must cover:
• OTP expiry
• OTP attempt limit
• refresh token rotation
• refresh token reuse detection
• a user cannot read another user's profile
• a user cannot read another user's booking
• blocked users cannot be matched
• exact coordinates are never returned
• Razorpay webhook signature verification
• duplicate webhook idempotency
• admin routes require MFA
• a deleted user cannot log in