# RaftUp - Agent Task Cards

## Overview

This document contains task breakdowns for 5 specialized Claude agents working in parallel. Each agent has domain expertise and clear deliverables.

---

## 🏗️ ARCHITECT AGENT

### Responsibilities
- Database schema design
- API contract design (OpenAPI)
- Architecture Decision Records
- Integration planning

### Phase 1 Tasks (Week 1-2)

#### ARCH-001: Finalize Database Schema
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 4 hours

Description:
Review and finalize the database schema in /supabase/migrations/001_initial_schema.sql

Deliverables:
- [ ] Verify all table relationships
- [ ] Add missing indexes for query performance
- [ ] Ensure RLS policies cover all access patterns
- [ ] Document schema in /docs/database-schema.md

Acceptance Criteria:
- Schema supports all features in spec
- No N+1 query issues
- RLS policies tested
```

#### ARCH-002: Create OpenAPI Specification
```
Priority: P0 (Critical)
Dependencies: ARCH-001
Estimated: 6 hours

Description:
Create comprehensive OpenAPI 3.0 spec for all API endpoints.

Deliverables:
- [ ] /docs/api/openapi.yaml
- [ ] All CRUD endpoints for entities
- [ ] Authentication endpoints
- [ ] Payment/Pool endpoints
- [ ] Safety endpoints

Acceptance Criteria:
- Valid OpenAPI 3.0 spec
- All endpoints documented with examples
- Error responses defined
```

#### ARCH-003: Architecture Decision Records
```
Priority: P1 (High)
Dependencies: None
Estimated: 3 hours

Description:
Document key architectural decisions.

Deliverables:
- [ ] /docs/adr/001-monorepo-structure.md
- [ ] /docs/adr/002-offline-first-watermelondb.md
- [ ] /docs/adr/003-razorpay-over-stripe.md
- [ ] /docs/adr/004-supabase-backend.md
- [ ] /docs/adr/005-expo-react-native.md

Acceptance Criteria:
- Each ADR follows template
- Context, decision, consequences documented
```

#### ARCH-004: Define TypeScript Interfaces
```
Priority: P0 (Critical)
Dependencies: ARCH-001
Estimated: 3 hours

Description:
Ensure shared types match database schema exactly.

Deliverables:
- [ ] Review /packages/shared/src/types/index.ts
- [ ] Add any missing types
- [ ] Add JSDoc comments
- [ ] Export database row types

Acceptance Criteria:
- Types match DB schema 1:1
- All agents can import types
```

---

## 🔧 DEVOPS AGENT

### Responsibilities
- Infrastructure setup
- CI/CD pipelines
- Supabase configuration
- Deployment automation

### Phase 1 Tasks (Week 1-2)

#### DEVOPS-001: Supabase Project Setup
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 2 hours

Description:
Configure local Supabase environment.

Deliverables:
- [ ] /supabase/config.toml - Complete configuration
- [ ] Storage buckets configured
- [ ] Auth providers enabled
- [ ] Edge functions directory structure

Acceptance Criteria:
- `supabase start` works
- Studio accessible at localhost:54323
- Auth flow works locally
```

#### DEVOPS-002: GitHub Actions CI/CD
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 4 hours

Description:
Create CI/CD pipeline for all packages.

Deliverables:
- [ ] /.github/workflows/ci.yml - Lint, test, build
- [ ] /.github/workflows/deploy-preview.yml - PR previews
- [ ] /.github/workflows/deploy-prod.yml - Production deploy
- [ ] Branch protection rules documentation

Acceptance Criteria:
- CI runs on all PRs
- Tests must pass to merge
- Auto-deploy on main push
```

#### DEVOPS-003: Expo EAS Configuration
```
Priority: P1 (High)
Dependencies: None
Estimated: 2 hours

Description:
Configure Expo Application Services for builds.

Deliverables:
- [ ] /apps/mobile/eas.json
- [ ] Development, preview, production profiles
- [ ] Environment variable handling
- [ ] Build documentation

Acceptance Criteria:
- `eas build --profile development` works
- OTA updates configured
```

#### DEVOPS-004: Environment Management
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 2 hours

Description:
Set up environment variable management.

Deliverables:
- [ ] /.env.example - Complete with all vars
- [ ] /apps/mobile/.env.example
- [ ] Environment validation script
- [ ] Secret management documentation

Acceptance Criteria:
- All env vars documented
- Validation catches missing vars
```

#### DEVOPS-005: Docker Development Setup
```
Priority: P2 (Medium)
Dependencies: DEVOPS-001
Estimated: 2 hours

Description:
Create Docker Compose for full local stack.

Deliverables:
- [ ] /docker-compose.yml
- [ ] Include mock API server
- [ ] Include Supabase services
- [ ] Documentation for usage

Acceptance Criteria:
- `docker-compose up` starts everything
- All services networked correctly
```

---

## 📱 MOBILE AGENT

### Responsibilities
- React Native app development
- Offline-first implementation
- UI components
- Navigation & screens

### Phase 1 Tasks (Week 1-2)

#### MOBILE-001: Project Structure Setup
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 3 hours

Description:
Set up complete Expo project structure.

Deliverables:
- [ ] /apps/mobile/app/ - Expo Router structure
- [ ] /apps/mobile/src/components/ - Base components
- [ ] /apps/mobile/src/hooks/ - Custom hooks
- [ ] babel.config.js, metro.config.js

Acceptance Criteria:
- `pnpm dev:mobile` starts app
- Navigation works
- TypeScript configured
```

#### MOBILE-002: Authentication Screens
```
Priority: P0 (Critical)
Dependencies: MOBILE-001
Estimated: 4 hours

Description:
Complete auth flow UI.

Deliverables:
- [ ] Welcome screen (done)
- [ ] Login screen (done)
- [ ] Signup screen
- [ ] OTP verification screen
- [ ] Forgot password screen
- [ ] Auth store integration

Acceptance Criteria:
- All auth flows work
- Error handling
- Loading states
```

#### MOBILE-003: Tab Navigation & Home
```
Priority: P0 (Critical)
Dependencies: MOBILE-002
Estimated: 4 hours

Description:
Main app navigation structure.

Deliverables:
- [ ] Tab layout (done)
- [ ] Home screen (done)
- [ ] Explore screen (search/filter)
- [ ] Create screen (admin)
- [ ] Community screen
- [ ] Profile screen

Acceptance Criteria:
- All tabs navigate correctly
- Icons display
- Screens have basic layout
```

#### MOBILE-004: Event Components
```
Priority: P1 (High)
Dependencies: MOBILE-003
Estimated: 5 hours

Description:
Event listing and detail components.

Deliverables:
- [ ] EventCard component
- [ ] EventList component (with filters)
- [ ] EventDetail screen
- [ ] EventBooking flow
- [ ] EventMap component

Acceptance Criteria:
- Events load from API
- Pull to refresh
- Filter/search works
```

#### MOBILE-005: Profile & Settings
```
Priority: P1 (High)
Dependencies: MOBILE-002
Estimated: 3 hours

Description:
User profile management.

Deliverables:
- [ ] Profile view screen
- [ ] Edit profile screen
- [ ] Settings screen
- [ ] My bookings list
- [ ] My badges display

Acceptance Criteria:
- Profile data editable
- Avatar upload
- Settings persist
```

### Phase 2 Tasks (Week 3-4)

#### MOBILE-006: WatermelonDB Setup
```
Priority: P0 (Critical)
Dependencies: MOBILE-001
Estimated: 6 hours

Description:
Implement offline-first database.

Deliverables:
- [ ] /apps/mobile/src/db/schema.ts
- [ ] /apps/mobile/src/db/models/*.ts
- [ ] Sync adapter for Supabase
- [ ] Migration handling

Acceptance Criteria:
- Data persists offline
- Sync works when online
- Conflicts resolved
```

#### MOBILE-007: Mapbox Integration
```
Priority: P1 (High)
Dependencies: MOBILE-004
Estimated: 5 hours

Description:
Map features for events and hazards.

Deliverables:
- [ ] MapView component
- [ ] Event markers
- [ ] Hazard markers
- [ ] River course overlay
- [ ] Offline map download

Acceptance Criteria:
- Maps load correctly
- Markers interactive
- Offline maps work
```

---

## 💰 FINTECH AGENT

### Responsibilities
- Razorpay integration
- Payment pool logic
- Organizer onboarding
- Refund handling

### Phase 1 Tasks (Week 1-2)

#### FIN-001: Razorpay SDK Setup
```
Priority: P0 (Critical)
Dependencies: None
Estimated: 2 hours

Description:
Configure Razorpay React Native SDK.

Deliverables:
- [ ] react-native-razorpay installed
- [ ] iOS/Android configuration
- [ ] Test mode verified
- [ ] /apps/mobile/src/services/razorpay.ts (done)

Acceptance Criteria:
- SDK initializes
- Test payment works
```

#### FIN-002: Create Order Edge Function
```
Priority: P0 (Critical)
Dependencies: DEVOPS-001
Estimated: 3 hours

Description:
Server-side order creation for Razorpay.

Deliverables:
- [ ] /supabase/functions/razorpay-create-order/index.ts
- [ ] Order creation logic
- [ ] Amount validation
- [ ] Notes attachment

Acceptance Criteria:
- Returns valid order ID
- Order stored in DB
```

#### FIN-003: Payment Verification Function
```
Priority: P0 (Critical)
Dependencies: FIN-002
Estimated: 3 hours

Description:
Verify payment signature server-side.

Deliverables:
- [ ] /supabase/functions/razorpay-verify-payment/index.ts
- [ ] Signature verification
- [ ] Payment status update
- [ ] Contribution status update

Acceptance Criteria:
- Valid signatures accepted
- Invalid rejected
- DB updated correctly
```

#### FIN-004: Webhook Handler
```
Priority: P0 (Critical)
Dependencies: FIN-003
Estimated: 4 hours

Description:
Handle all Razorpay webhooks.

Deliverables:
- [ ] /supabase/functions/razorpay-webhook/index.ts
- [ ] payment.captured handling
- [ ] payment.failed handling
- [ ] refund.created handling
- [ ] Webhook signature verification

Acceptance Criteria:
- All events handled
- Idempotent processing
- Logging for debugging
```

### Phase 2 Tasks (Week 3-4)

#### FIN-005: Payment Pool Logic
```
Priority: P0 (Critical)
Dependencies: FIN-004
Estimated: 6 hours

Description:
Complete pool management system.

Deliverables:
- [ ] Pool creation API
- [ ] Contribution management
- [ ] Progress calculation
- [ ] Pool status updates
- [ ] Equal/custom/itemized splits

Acceptance Criteria:
- All split types work
- Progress updates realtime
- Status transitions correct
```

#### FIN-006: Organizer Onboarding
```
Priority: P1 (High)
Dependencies: FIN-001
Estimated: 5 hours

Description:
Razorpay Route linked account setup.

Deliverables:
- [ ] /supabase/functions/razorpay-create-account/index.ts
- [ ] Organizer onboarding UI
- [ ] KYC document handling
- [ ] Account status tracking

Acceptance Criteria:
- Linked account created
- KYC info captured
- Status visible to organizer
```

#### FIN-007: Payout & Refund System
```
Priority: P1 (High)
Dependencies: FIN-005, FIN-006
Estimated: 5 hours

Description:
Release funds and handle refunds.

Deliverables:
- [ ] /supabase/functions/razorpay-transfer/index.ts
- [ ] /supabase/functions/razorpay-refund/index.ts
- [ ] Escrow release logic
- [ ] Auto-refund on cancellation
- [ ] Partial refund handling

Acceptance Criteria:
- Transfers work
- Refunds process correctly
- Edge cases handled
```

#### FIN-008: Payment UI Components
```
Priority: P1 (High)
Dependencies: FIN-001
Estimated: 4 hours

Description:
Mobile payment UI.

Deliverables:
- [ ] PaymentButton component
- [ ] PoolContributionCard
- [ ] PaymentHistory screen
- [ ] RefundStatus component

Acceptance Criteria:
- UPI prominent
- Clear feedback
- Error handling
```

---

## 🛡️ SAFETY AGENT

### Responsibilities
- Water data integration
- Emergency heartbeat system
- Hazard reporting
- Digital waivers

### Phase 1 Tasks (Week 1-2)

#### SAFETY-001: Water Level Service
```
Priority: P1 (High)
Dependencies: None
Estimated: 4 hours

Description:
Integrate water level data.

Deliverables:
- [ ] /apps/mobile/src/services/waterLevel.ts
- [ ] Mock API integration for dev
- [ ] India-WRIS API research
- [ ] Caching strategy

Acceptance Criteria:
- Mock data works locally
- UI displays levels
- Safety thresholds work
```

#### SAFETY-002: Hazard Reporting System
```
Priority: P1 (High)
Dependencies: MOBILE-007
Estimated: 5 hours

Description:
Crowdsourced hazard reports.

Deliverables:
- [ ] Report hazard screen
- [ ] Hazard map overlay
- [ ] Photo upload
- [ ] Confirmation/dispute system
- [ ] Offline report queue

Acceptance Criteria:
- Reports save offline
- Sync when online
- Map shows hazards
```

#### SAFETY-003: Digital Waiver System
```
Priority: P0 (Critical)
Dependencies: MOBILE-004
Estimated: 4 hours

Description:
E-signature waivers for participants.

Deliverables:
- [ ] Waiver text storage
- [ ] Signature capture component
- [ ] Waiver status in booking
- [ ] Reminder notifications

Acceptance Criteria:
- Signature captured
- Timestamped
- Required before event
```

### Phase 2 Tasks (Week 3-4)

#### SAFETY-004: Emergency Heartbeat Cron
```
Priority: P0 (Critical)
Dependencies: DEVOPS-001
Estimated: 5 hours

Description:
Server-side safety monitoring.

Deliverables:
- [ ] /supabase/functions/safety-heartbeat/index.ts
- [ ] Cron job configuration
- [ ] Alert escalation logic
- [ ] SMS integration (Twilio)

Acceptance Criteria:
- Runs every 15 minutes
- Alerts sent correctly
- Escalation works
```

#### SAFETY-005: Trip Start/End Flow
```
Priority: P1 (High)
Dependencies: SAFETY-004
Estimated: 4 hours

Description:
Organizer trip management.

Deliverables:
- [ ] Start trip button/screen
- [ ] Close trip flow
- [ ] Active trip indicator
- [ ] Emergency contact display

Acceptance Criteria:
- Trip status tracked
- Buffer time configurable
- UI clear for organizer
```

#### SAFETY-006: Weather Integration
```
Priority: P2 (Medium)
Dependencies: SAFETY-001
Estimated: 3 hours

Description:
Weather data for trip planning.

Deliverables:
- [ ] Weather API integration
- [ ] 7-day forecast display
- [ ] Weather alerts
- [ ] Event detail weather widget

Acceptance Criteria:
- Forecast displays
- Alerts shown
- Cached offline
```

#### SAFETY-007: Safety Dashboard (Admin)
```
Priority: P2 (Medium)
Dependencies: SAFETY-001, SAFETY-002
Estimated: 4 hours

Description:
Organizer safety overview.

Deliverables:
- [ ] Water conditions summary
- [ ] Active hazards for route
- [ ] Weather forecast
- [ ] Participant waiver status

Acceptance Criteria:
- All safety data in one view
- Pre-trip checklist
- Print/share capability
```

---

## 📋 Coordination Notes

### Shared Contracts
All agents should reference these shared resources:

1. **Types**: `/packages/shared/src/types/index.ts`
2. **Constants**: `/packages/shared/src/constants/index.ts`
3. **API Spec**: `/docs/api/openapi.yaml` (once created)
4. **DB Schema**: `/supabase/migrations/001_initial_schema.sql`

### Git Workflow
```
main (protected)
  └── develop
        ├── feature/arch-001-schema
        ├── feature/devops-002-cicd
        ├── feature/mobile-003-navigation
        ├── feature/fin-002-create-order
        └── feature/safety-004-heartbeat
```

### Daily Sync Points
- Each agent pushes to their feature branch
- PRs reviewed by relevant agent (e.g., FIN reviews MOBILE payment UI)
- Integration tests run on develop branch

### Priority Legend
- **P0**: Must complete in phase
- **P1**: Should complete in phase
- **P2**: Nice to have

---

## Progress Tracking

### Phase 1 Completion Checklist (Week 1-2)

#### Architect
- [ ] ARCH-001: Database schema
- [ ] ARCH-002: OpenAPI spec
- [ ] ARCH-003: ADRs
- [ ] ARCH-004: TypeScript types

#### DevOps
- [ ] DEVOPS-001: Supabase setup
- [ ] DEVOPS-002: CI/CD
- [ ] DEVOPS-003: EAS config
- [ ] DEVOPS-004: Env management

#### Mobile
- [ ] MOBILE-001: Project structure
- [ ] MOBILE-002: Auth screens
- [ ] MOBILE-003: Tab navigation
- [ ] MOBILE-004: Event components
- [ ] MOBILE-005: Profile

#### Fintech
- [ ] FIN-001: Razorpay SDK
- [ ] FIN-002: Create order
- [ ] FIN-003: Verify payment
- [ ] FIN-004: Webhooks

#### Safety
- [ ] SAFETY-001: Water levels
- [ ] SAFETY-002: Hazard reporting
- [ ] SAFETY-003: Digital waivers

---

*Last Updated: January 2025*
