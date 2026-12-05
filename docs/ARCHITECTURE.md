SameVibe Pods Architecture

1. Product Summary

SameVibe Pods is a friendship-only app for adults aged 21-30 who recently moved to a new city.

The product forms small fixed Pods of 3-6 people. The same group meets three times in four weeks.

The promise:
No swiping. No cold DMs. No awkward planning.

Tagline:
Ek mulaqat introduction hai. Teesri friendship ki shuruaat.

North-star metric:
Verified Third Meetup Rate.

A verified third meetup means:
• at least 3 original Pod members attend
• two separate private confirmations are collected
• no founder or paid host is present
• the meetup is not counted if it was fully organised by the platform

2. Core User Segment

Primary users:
• 21-30-year-old adults
• moved to the city in the last 0-6 months
• first or second job
• wants friends, not dating
• comfortable attending alone
• prefers low-pressure social settings

Secondary users:
• PG and co-living residents
• postgraduate students
• new employees in companies

Excluded users:
• under 18
• dating-only intent
• unsafe or previously restricted users

3. Product Principles

1. Friendship only.
2. Repeat meetings matter more than first introductions.
3. Small groups reduce pressure.
4. No open DMs before mutual consent.
5. No swiping or public popularity scores.
6. Location privacy is a core feature, not an afterthought.
7. AI explains, suggests and summarizes. AI does not make final safety decisions.
8. Trust and safety wins over growth.

4. Stack

Mobile and web app:
• Expo
• React Native
• TypeScript
• Expo Router
• React Native Web
• TanStack Query
• Zustand
• React Hook Form
• Zod

Admin app:
• Next.js
• TypeScript
• Tailwind CSS
• Server-side protected routes

API:
• NestJS
• Node.js 20
• Prisma
• Zod validation
• REST first
• Socket.IO later for Pod chat

AI service:
• FastAPI
• Python 3.12
• deterministic rules first
• optimisation and scoring after constraints
• LLM reason cards only after rule-based matching

Data:
• PostgreSQL 16
• PostGIS
• Redis
• S3 or Cloudflare R2

Payments:
• Razorpay
• server-verified payments
• webhook idempotency
• refundable reliability bond support

Messaging:
• Expo Notifications
• FCM
• APNs
• MSG91 or Twilio for OTP
• Resend for email

Infrastructure:
• Railway for dev/staging
• AWS ECS Fargate for production
• RDS PostgreSQL
• ElastiCache Redis
• S3
• CloudFront
• GitHub Actions
• EAS Build and Submit

Observability:
• Sentry
• structured logs
• audit logs
• Prometheus and Grafana later

5. Repository Layout

Root:
• AGENTS.md
• .env.example
• README.md
• docs/
• apps/
• services/
• packages/
• infra/
• scripts/
• .github/

apps/mobile:
• Expo app for Android, iOS and web
• app routes stay thin
• feature logic lives in src/features
• shared API client, secure storage and UI live in src/shared

apps/admin:
• admin dashboard
• Pod operations
• safety moderation
• booking review
• refunds
• analytics

services/api:
• NestJS API
• authentication
• profiles
• discovery
• Pod lifecycle
• bookings
• payments
• safety
• notifications
• audit logs

services/ai:
• FastAPI service
• matching
• reason card creation
• icebreaker suggestions
• no-show risk hints
• safety triage summaries

packages/shared:
• Zod schemas
• shared TypeScript types
• API contract types
• no UI
• no database code

infra:
• local Docker Compose
• later Terraform or AWS CDK
• deployment notes

docs:
• architecture
• database plan
• security rules
• decision records

6. Future Folder Tree

frndship/
• AGENTS.md
• .env.example
• README.md
• docs/
  • ARCHITECTURE.md
  • DATABASE.md
  • SECURITY.md
  • adr/
• apps/
  • mobile/
    • app/
      • _layout.tsx
      • index.tsx
      • auth/
      • onboarding/
      • tabs/
      • pods/
    • src/
      • features/
        • auth/
        • onboarding/
        • discovery/
        • pods/
        • profile/
        • safety/
        • payments/
      • shared/
        • api/
        • storage/
        • theme/
        • ui/
        • validation/
  • admin/
    • app/
    • src/
• services/
  • api/
    • prisma/
    • src/
      • common/
      • infra/
      • modules/
        • auth/
        • profile/
        • discovery/
        • pods/
        • bookings/
        • payments/
        • safety/
        • notifications/
        • admin/
        • audit/
  • ai/
    • app/
      • main.py
      • matching.py
      • reason_cards.py
      • safety_triage.py
    • tests/
• packages/
  • shared/
    • src/
      • auth.ts
      • profile.ts
      • discovery.ts
      • pods.ts
      • safety.ts
      • payments.ts
• infra/
  • docker/
  • aws/
• scripts/
• .github/
  • workflows/

7. Client Architecture

The mobile app uses Expo Router.

Route files should be thin.

Allowed in routes:
• render screens
• call hooks
• call feature actions
• navigate

Not allowed in routes:
• direct fetch calls
• payment verification
• token refresh logic
• raw storage access
• matching logic
• safety decisions

Feature folders own logic.

Example feature structure:

apps/mobile/src/features/auth/
• auth.api.ts
• auth.store.ts
• auth.schemas.ts
• useAuth.ts
• components/

apps/mobile/src/features/pods/
• pods.api.ts
• pods.store.ts
• useMyPods.ts
• components/

apps/mobile/src/shared/
• api/client.ts
• storage/session.ts
• theme/tokens.ts
• ui/Button.tsx
• ui/Card.tsx

8. API Architecture

The API is a NestJS modular monolith.

Every module follows:
• module
• controller
• service
• repository
• schemas

Controllers:
• parse request
• validate input
• call service
• return response

Services:
• business rules
• permissions
• workflows
• transaction boundaries

Repositories:
• database queries
• ownership filters
• table joins

Schemas:
• request validation
• response shape
• shared Zod contracts

9. API Response Contract

Successful API response:

{
  "ok": true,
  "data": {}
}

Failed API response:

{
  "ok": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}

Do not return raw database errors to the client.

10. Auth Architecture

Supported auth methods:
• phone OTP
• email and password later
• Google OAuth
• Sign in with Apple
• TOTP MFA
• biometric local unlock on device

Token policy:
• access JWT: 15 minutes
• refresh token: 30 days
• refresh tokens rotate
• device-bound sessions
• reuse detection revokes the token family

Phone OTP policy:
• 6 digits
• 5 minute expiry
• 3 wrong attempts
• rate limited per phone and IP

MFA:
• TOTP
• 10 backup codes
• required for admin users
• step-up MFA for sensitive actions

Sensitive actions:
• phone change
• payment refund
• account deletion
• safety case decision
• admin role change

11. Trust Levels

L0:
• account created
• not verified

L1:
• phone OTP verified

L2:
• date of birth confirms 18+

L3:
• selfie liveness and face match completed

L4:
• two or more attended meetups
• no upheld safety reports

Feature access should increase gradually by trust level.

12. Location Architecture

Location collection:
• foreground only
• user action required
• no background tracking by default

Server stores only:
• approximate geohash
• zone label
• last updated timestamp

Server must discard:
• exact latitude
• exact longitude
• raw movement history

Discovery returns:
• newcomer count nearby
• distance bands
• open Pods
• approximate zone

Discovery never returns:
• exact coordinates
• individual pins
• exact distance to a person
• live location

Distance examples:
• under 2 km
• 2-4 km
• 4-8 km
• 8-15 km

13. Pod Lifecycle

Pod states:
1. forming
2. confirmed
3. running
4. completed
5. cancelled

Pod size:
• minimum 3
• ideal 4
• maximum 6

A Pod should include:
• zone
• meeting slot
• compatibility constraints
• 3 planned meetup opportunities
• safety rules
• quiet exit option
• private continuation choices

Meetup pattern:
• Meetup 1: hosted
• Meetup 2: hosted
• Meetup 3: member-led and free

14. Matching Architecture

Matching order:
1. eligibility rules
2. safety rules
3. hard constraints
4. optimisation
5. scoring
6. reason card
7. human review for edge cases

Hard constraints:
• 18+ only
• same city or feasible zone
• feasible travel radius
• compatible time slot
• language overlap
• friendship-only consent
• blocked users never together
• active report restrictions respected

Optimisation:
• balance Pod size
• reduce travel burden
• match energy levels
• increase chance of repeat attendance
• avoid isolating one very different user in the group

Scoring inputs:
• availability overlap
• location zone
• activity preference
• social battery
• language
• spend comfort
• newcomer status

Reason cards:
• plain facts only
• no fake match percentages
• no sensitive trait guesses
• no romantic language

15. AI Responsibilities

AI can:
• ask onboarding questions
• extract constraints
• suggest activities
• create reason cards
• suggest icebreakers
• flag no-show risk
• summarize feedback
• summarize safety reports for human review

AI cannot:
• make final ban decisions
• decide guilt in a safety report
• expose sensitive user traits
• invent compatibility scores
• pressure users into meeting
• bypass hard safety rules

16. Booking and Payments

Pilot pricing:
• Rs 199 per hosted meeting
• Rs 99 refundable reliability bond
• third member-led meeting is free

Payment rules:
• client starts booking
• server creates Razorpay order
• client pays
• server verifies payment
• webhook confirms status
• booking is marked paid only after server verification

Every payment workflow needs:
• idempotency key
• audit log
• refund status
• failure recovery

17. Safety Architecture

Core safety features:
• 18+ only
• phone verification
• public daytime venue
• named host for hosted meetups
• report user
• block user
• emergency guidance
• quiet exit
• venue reveal timing
• no individual location pins
• one-to-one contact only after mutual opt-in

Serious reports:
• freeze repeat pairing
• send to moderation queue
• human review required
• log decision
• notify affected users carefully

18. Admin Architecture

Admin app must support:
• user search
• Pod creation and review
• venue management
• host management
• bookings
• refunds
• report queue
• audit logs
• metrics dashboard

Admin roles:
• super_admin
• ops_admin
• safety_reviewer
• host

Every admin action must be audited.

19. UI Rules

Brand feel:
• calm
• safe
• low-pressure
• introvert-friendly
• not dating-coded

Core colors:
• Deep navy: #0E1726
• Soft violet: #6B3FE7
• Card navy: #17213A
• Muted text: #9AA8C7
• Success: #36C08A
• Warning: #E0A33E

UI rules:
• no endless swipe cards
• no popularity ranking
• no follower counts
• no public like counts
• no pressure countdowns
• clear safety copy
• clear quiet exit copy

20. Performance Rules

Mobile app must work well on mid-range Android devices.

Rules:
• avoid heavy animations
• avoid auto-playing videos
• keep first screen fast
• cache safely
• do not cache private admin pages
• keep network calls predictable

21. Build Strategy

This project is one unified production-grade build.

Build in vertical slices:
1. governance docs
2. shared contracts
3. API skeleton
4. auth
5. profile and onboarding
6. discovery privacy
7. matching service
8. Pods
9. bookings and payments
10. safety
11. admin dashboard
12. notifications
13. CI/CD and deployment hardening

Each slice should be reviewable and testable.