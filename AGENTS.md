SameVibe Pods Agent Operating Manual

This file is the rulebook for every future coding session in this repository.

SameVibe Pods is a friendship-only app for recently relocated adults. The product goal is to help 21-30-year-old newcomers form small, repeat-meeting Pods without swiping, cold DMs or awkward planning.

Tagline:
Ek mulaqat introduction hai. Teesri friendship ki shuruaat.

North-star metric:
Verified Third Meetup Rate.

1. Mandatory Pre-Flight

Before writing or changing any code, read these files:

1. AGENTS.md
2. docs/ARCHITECTURE.md
3. docs/DATABASE.md
4. docs/SECURITY.md

Do not guess the architecture from memory. These files are the source of truth.

2. Strict Phase Rule

Phase 0 is documentation only.

During Phase 0, create only these files:

1. AGENTS.md
2. .env.example
3. docs/ARCHITECTURE.md
4. docs/DATABASE.md
5. docs/SECURITY.md

Do not create app code, API code, SQL migrations, package.json, tests or CI until Phase 0 is approved.

3. One Vertical Slice Per Task

Never bundle unrelated work.

Good examples:
• Add shared auth schemas only.
• Add API health module only.
• Add mobile login screen only.
• Add Razorpay webhook only.

Bad examples:
• Add auth, database, mobile screens, payments and CI in one change.
• Change frozen security code while building UI.
• Add migrations and app routes in the same unreviewed change.

4. Repository Layers

Future code must follow this separation:

Layer 0: Root governance
• AGENTS.md
• .env.example
• docs/
• .github/
• scripts/

Layer 1: Shared contracts
• packages/shared/
• Zod schemas
• API request and response types
• No database access
• No UI code

Layer 2: Backend infrastructure brain
• services/api/src/common/
• services/api/src/infra/
• Prisma client
• Redis client
• crypto utilities
• guards
• pipes
• filters
• config validation

Layer 3: Backend business modules
• services/api/src/modules/auth/
• services/api/src/modules/profile/
• services/api/src/modules/discovery/
• services/api/src/modules/pods/
• services/api/src/modules/bookings/
• services/api/src/modules/safety/
• services/api/src/modules/notifications/

Layer 4: AI service
• services/ai/app/
• matching
• reason cards
• no-show risk
• icebreaker suggestions
• safety triage summaries

Layer 5: Mobile app
• apps/mobile/app/ for routes only
• apps/mobile/src/features/ for feature logic
• apps/mobile/src/shared/ for API client, theme, storage and UI primitives

Layer 6: Admin app
• apps/admin/ for operations dashboard
• moderation queue
• Pod management
• analytics
• refunds
• safety review

5. Route and Screen Rules

Mobile route files must stay thin.

Allowed in route files:
• render UI
• call feature hooks
• navigate between screens

Not allowed in route files:
• raw fetch calls
• business rules
• token handling
• payment verification
• matching logic
• safety decisions

Use feature folders instead:

apps/mobile/src/features/auth/
apps/mobile/src/features/onboarding/
apps/mobile/src/features/discovery/
apps/mobile/src/features/pods/
apps/mobile/src/features/safety/
apps/mobile/src/features/payments/

6. API Module Pattern

Every backend module must follow this shape:

services/api/src/modules/<feature>/
• <feature>.module.ts
• <feature>.controller.ts
• <feature>.service.ts
• <feature>.repository.ts
• <feature>.schemas.ts

Controller rule:
Controllers validate input, call services and return responses. No business logic.

Service rule:
Services contain business rules.

Repository rule:
Repositories contain database queries. Every user-scoped query must check ownership.

Schema rule:
Schemas define validation using shared Zod contracts where possible.

7. Frozen Brain Protection

Once these areas are created and reviewed, treat them as frozen:

• services/api/src/common/
• services/api/src/infra/
• packages/shared/
• applied database migrations
• auth token logic
• location privacy logic
• encryption utilities

Do not modify frozen areas unless the user explicitly asks for it.

8. Security Non-Negotiables

Never commit real secrets.

Never return exact user coordinates.

Never show individual map pins for users.

Never allow one-to-one DMs unless both users opt in after a meetup.

Never expose romantic discovery inside friendship Pods.

Never use fake match percentages like "87% match".

Never make automated safety punishments without human review.

Never store ID documents unless a later legal review explicitly requires it.

9. Location Privacy Rule

The app may collect a foreground location fix only when the user taps an action.

The server must immediately round location to an approximate cell.

Store:
• approximate geohash
• zone label
• update timestamp

Do not store:
• exact latitude
• exact longitude
• background location stream
• individual location history

Discovery must show:
• aggregate counts
• distance bands
• open Pods

Discovery must not show:
• exact distance
• profile pins
• live user movement

10. Matching Rule

Matching order must be:

1. hard safety and eligibility rules
2. hard constraints
3. optimisation
4. scoring
5. explainable reason card
6. human review for risky cases

Hard rules include:
• 18+ only
• friendship-only consent
• blocked users never together
• feasible time slot
• feasible travel radius
• language compatibility
• active safety restrictions

Reason cards must use plain facts:
• "You all picked Saturday afternoon"
• "You all are comfortable with cafe meetups"
• "Everyone is within a similar travel radius"

Reason cards must not claim:
• fake compatibility percentages
• personality diagnosis
• mental health conclusions
• romantic intent

11. Payment and Booking Rule

Every payment, refund and webhook must be idempotent.

Use idempotency keys for:
• booking creation
• Razorpay order creation
• Razorpay webhook processing
• bond refund
• cancellation refund

Never mark a booking paid from the client alone. Server must verify payment status.

12. Safety and Moderation Rule

Reports must be private.

Blocks must prevent future pairing.

A serious safety report freezes repeat pairing until review.

AI may summarize reports but cannot make final disciplinary decisions.

Human review is required for:
• ban
• account restriction
• refund denial after safety report
• serious incident classification

13. Mandatory Verification Gate

Before finishing any future code task, run the relevant checks.

For TypeScript work:
• pnpm typecheck
• pnpm lint
• pnpm test

For API and database work:
• Prisma migration check
• API tests
• auth ownership tests

For AI service work:
• pytest
• ruff check

For app work:
• Expo web smoke test
• Android smoke test where possible
• iOS smoke test where possible

If checks cannot run, clearly state why and what manual verification was done.

14. Public Repository Rule

This repository is public.

Never commit:
• .env
• private keys
• Apple keys
• Google service account JSON
• Razorpay secrets
• SMS provider secrets
• Sentry auth tokens
• database dumps
• real user data

Only commit placeholder values in .env.example.