# RaftUp - Local Development Setup Guide

## Overview

This guide covers running the complete RaftUp stack locally on your machine before deploying anywhere. Everything works offline-first, so you can develop even without internet.

```
┌─────────────────────────────────────────────────────────────────┐
│                    LOCAL DEVELOPMENT STACK                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Your Machine                                                    │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │   Expo Go   │  │  Web Browser│  │  Expo Dev Build │   │  │
│  │  │  (Phone)    │  │  localhost  │  │  (Simulator)    │   │  │
│  │  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘   │  │
│  │         │                │                   │            │  │
│  │         └────────────────┼───────────────────┘            │  │
│  │                          │                                │  │
│  │                          ▼                                │  │
│  │  ┌───────────────────────────────────────────────────┐   │  │
│  │  │              Expo Dev Server                       │   │  │
│  │  │              localhost:8081                        │   │  │
│  │  └───────────────────────┬───────────────────────────┘   │  │
│  │                          │                                │  │
│  │                          ▼                                │  │
│  │  ┌───────────────────────────────────────────────────┐   │  │
│  │  │           Supabase Local (Docker)                  │   │  │
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐  │   │  │
│  │  │  │Postgres │ │  Auth   │ │ Storage │ │  Edge   │  │   │  │
│  │  │  │  :5432  │ │ :9999   │ │ :9000   │ │Functions│  │   │  │
│  │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘  │   │  │
│  │  └───────────────────────────────────────────────────┘   │  │
│  │                                                           │  │
│  │  ┌───────────────────────────────────────────────────┐   │  │
│  │  │           Local Services                           │   │  │
│  │  │  ┌─────────────┐  ┌─────────────────────────────┐ │   │  │
│  │  │  │  Razorpay   │  │  Mock APIs (Water, Weather) │ │   │  │
│  │  │  │  Test Mode  │  │  JSON Server / MSW          │ │   │  │
│  │  │  └─────────────┘  └─────────────────────────────┘ │   │  │
│  │  └───────────────────────────────────────────────────┘   │  │
│  │                                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Prerequisites

### Required Software

| Software | Version | Purpose | Install Command |
|----------|---------|---------|-----------------|
| **Node.js** | 18+ | JavaScript runtime | `nvm install 18` |
| **pnpm** | 8+ | Package manager | `npm install -g pnpm` |
| **Docker** | 24+ | Supabase local | [Docker Desktop](https://docker.com) |
| **Git** | 2.40+ | Version control | Pre-installed on most systems |
| **Expo CLI** | Latest | React Native dev | `npm install -g expo-cli` |
| **Supabase CLI** | Latest | Local Supabase | `npm install -g supabase` |

### Optional (for mobile testing)

| Software | Purpose |
|----------|---------|
| **Xcode** (Mac only) | iOS Simulator |
| **Android Studio** | Android Emulator |
| **Expo Go App** | Test on physical device |

### Check Installation

```bash
# Run this to verify everything is installed
node --version      # Should be 18+
pnpm --version      # Should be 8+
docker --version    # Should be 24+
git --version       # Should be 2.40+
supabase --version  # Should show version
```

---

## Step 1: Project Setup

### 1.1 Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-org/raftup.git
cd raftup

# Install dependencies
pnpm install

# Copy environment files
cp .env.example .env.local
cp apps/mobile/.env.example apps/mobile/.env.local
cp apps/web/.env.example apps/web/.env.local
```

### 1.2 Project Structure

```
raftup/
├── apps/
│   ├── mobile/                 # React Native + Expo app
│   │   ├── app/               # Expo Router screens
│   │   ├── src/
│   │   │   ├── components/    # Reusable components
│   │   │   ├── db/            # WatermelonDB models
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── services/      # API services
│   │   │   └── stores/        # Zustand stores
│   │   ├── app.json
│   │   └── package.json
│   │
│   └── web/                    # Next.js web app (optional)
│       └── ...
│
├── packages/
│   ├── shared/                 # Shared types & utils
│   │   ├── src/
│   │   │   ├── types/         # TypeScript types
│   │   │   └── utils/         # Shared utilities
│   │   └── package.json
│   │
│   └── ui/                     # Shared UI components
│       └── ...
│
├── supabase/
│   ├── functions/              # Edge Functions
│   │   ├── razorpay-webhook/
│   │   ├── safety-heartbeat/
│   │   └── ...
│   ├── migrations/             # Database migrations
│   ├── seed.sql               # Seed data
│   └── config.toml            # Supabase config
│
├── docs/
│   ├── api/                    # OpenAPI specs
│   └── adr/                    # Architecture decisions
│
├── docker-compose.yml          # Local services
├── package.json               # Root package.json
├── pnpm-workspace.yaml        # Monorepo config
└── turbo.json                 # Turborepo config
```

---

## Step 2: Supabase Local Setup

### 2.1 Start Supabase Locally

```bash
# Initialize Supabase (first time only)
supabase init

# Start Supabase services (Docker must be running)
supabase start
```

This will output something like:

```
Started supabase local development setup.

         API URL: http://127.0.0.1:54321
     GraphQL URL: http://127.0.0.1:54321/graphql/v1
          DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
      Studio URL: http://127.0.0.1:54323
    Inbucket URL: http://127.0.0.1:54324
      JWT secret: super-secret-jwt-token-with-at-least-32-characters
        anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Save these values to your `.env.local`:**

```env
# .env.local
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
```

### 2.2 Run Migrations

```bash
# Apply database migrations
supabase db push

# Or run migrations manually
supabase migration up
```

### 2.3 Seed Data

```bash
# Seed with test data (rivers, sample events, test users)
supabase db reset --seed
```

### 2.4 Access Supabase Studio

Open **http://127.0.0.1:54323** in your browser to:
- View/edit database tables
- Test authentication
- Monitor realtime subscriptions
- View storage buckets

### 2.5 Test Email (Inbucket)

Open **http://127.0.0.1:54324** to see all emails sent locally (password resets, confirmations, etc.)

---

## Step 3: Razorpay Test Mode

### 3.1 Get Test Credentials

1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Switch to **Test Mode** (toggle in top-right)
3. Go to **Settings → API Keys → Generate Test Key**

```env
# Add to .env.local
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxxx
```

### 3.2 Test Card Numbers

| Card Type | Number | CVV | Expiry |
|-----------|--------|-----|--------|
| Success | 4111 1111 1111 1111 | Any | Any future |
| Decline | 4111 1111 1111 1234 | Any | Any future |
| 3D Secure | 4000 0000 0000 0002 | Any | Any future |

### 3.3 Test UPI

In test mode, use any UPI ID format: `success@razorpay` or `failure@razorpay`

### 3.4 Local Webhook Testing

```bash
# Install Razorpay CLI or use ngrok
npm install -g ngrok

# Expose local server
ngrok http 54321

# Use ngrok URL in Razorpay Dashboard → Webhooks
# https://xxxx.ngrok.io/functions/v1/razorpay-webhook
```

---

## Step 4: Run the Mobile App

### 4.1 Start Expo Dev Server

```bash
# Navigate to mobile app
cd apps/mobile

# Start Expo
pnpm start
# or
npx expo start
```

This opens the Expo Dev Tools. You'll see:

```
Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Using Expo Go
› Press s │ switch to development build
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web
› Press r │ reload app
› Press m │ toggle menu
› Press ? │ show all commands
```

### 4.2 Run on Physical Device

1. Install **Expo Go** app on your phone
2. Scan QR code from terminal
3. App loads on your device

**Note:** Your phone and computer must be on the same WiFi network.

### 4.3 Run on Simulator

```bash
# iOS (Mac only)
pnpm ios
# or press 'i' in Expo terminal

# Android
pnpm android
# or press 'a' in Expo terminal
```

### 4.4 Run on Web

```bash
# Press 'w' in Expo terminal
# or
pnpm web
```

Opens at **http://localhost:8081**

---

## Step 5: Run Edge Functions Locally

### 5.1 Start Functions Server

```bash
# In root directory
supabase functions serve
```

This starts all Edge Functions at `http://127.0.0.1:54321/functions/v1/`

### 5.2 Test a Function

```bash
# Test the safety heartbeat function
curl -X POST http://127.0.0.1:54321/functions/v1/safety-heartbeat \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json"
```

### 5.3 Function Hot Reload

Functions auto-reload when you save changes. Check terminal for logs.

---

## Step 6: Mock External APIs

For offline development, mock the external APIs:

### 6.1 Create Mock Server

```bash
# Install JSON Server
pnpm add -D json-server

# Create mock data
mkdir mocks
```

```json
// mocks/db.json
{
  "water-levels": [
    {
      "id": "ganga-rishikesh",
      "river": "Ganga",
      "section": "Shivpuri-Rishikesh",
      "flowRate": 2450,
      "unit": "cumecs",
      "safetyLevel": "moderate",
      "updatedAt": "2025-01-17T10:00:00Z"
    }
  ],
  "weather": [
    {
      "id": "rishikesh",
      "location": "Rishikesh",
      "temperature": 28,
      "condition": "Partly Cloudy",
      "precipitation": 10
    }
  ],
  "hazards": [
    {
      "id": "1",
      "river": "Ganga",
      "type": "strainer",
      "severity": "medium",
      "lat": 30.1234,
      "lng": 78.5678,
      "description": "Fallen tree mid-channel"
    }
  ]
}
```

```json
// package.json - add script
{
  "scripts": {
    "mock-api": "json-server --watch mocks/db.json --port 3001"
  }
}
```

### 6.2 Use MSW for API Mocking (Alternative)

```typescript
// mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  // Mock water level API
  http.get('https://api.india-wris.gov.in/water-level/*', () => {
    return HttpResponse.json({
      flowRate: 2450,
      unit: 'cumecs',
      safetyLevel: 'moderate'
    });
  }),

  // Mock weather API
  http.get('https://api.openweathermap.org/*', () => {
    return HttpResponse.json({
      main: { temp: 28 },
      weather: [{ description: 'partly cloudy' }]
    });
  })
];
```

### 6.3 Environment-Based API URLs

```typescript
// src/config/api.ts
export const API_CONFIG = {
  waterLevel: __DEV__ 
    ? 'http://localhost:3001/water-levels'
    : 'https://api.india-wris.gov.in/water-level',
    
  weather: __DEV__
    ? 'http://localhost:3001/weather'
    : 'https://api.openweathermap.org',
};
```

---

## Step 7: Complete Local Environment

### 7.1 All-in-One Start Script

```json
// package.json
{
  "scripts": {
    "dev": "turbo run dev",
    "dev:all": "concurrently \"supabase start\" \"pnpm mock-api\" \"pnpm --filter mobile dev\"",
    "db:start": "supabase start",
    "db:stop": "supabase stop",
    "db:reset": "supabase db reset --seed",
    "db:studio": "open http://127.0.0.1:54323",
    "functions:serve": "supabase functions serve",
    "mock-api": "json-server --watch mocks/db.json --port 3001",
    "mobile": "pnpm --filter mobile start",
    "web": "pnpm --filter web dev",
    "test": "turbo run test",
    "lint": "turbo run lint"
  }
}
```

### 7.2 Start Everything

```bash
# Terminal 1: Start Supabase
pnpm db:start

# Terminal 2: Start Mock APIs
pnpm mock-api

# Terminal 3: Start Edge Functions
pnpm functions:serve

# Terminal 4: Start Mobile App
pnpm mobile
```

Or use the all-in-one command:

```bash
pnpm dev:all
```

### 7.3 Local URLs Summary

| Service | URL | Purpose |
|---------|-----|---------|
| **Expo App** | exp://192.168.x.x:8081 | Mobile app |
| **Web App** | http://localhost:8081 | Web version |
| **Supabase API** | http://127.0.0.1:54321 | Backend API |
| **Supabase Studio** | http://127.0.0.1:54323 | Database UI |
| **Inbucket** | http://127.0.0.1:54324 | Email testing |
| **Mock APIs** | http://localhost:3001 | External APIs |
| **Edge Functions** | http://127.0.0.1:54321/functions/v1 | Serverless functions |

---

## Step 8: Testing Locally

### 8.1 Test Accounts

Create these test accounts in Supabase Studio or via seed:

| Email | Password | Role | Purpose |
|-------|----------|------|---------|
| admin@test.com | Test@123 | admin | Organizer testing |
| member@test.com | Test@123 | member | Participant testing |
| guest@test.com | Test@123 | guest | Guest flow testing |

### 8.2 Test Flows

#### Flow 1: Event Creation (Admin)
```
1. Login as admin@test.com
2. Navigate to Create Event
3. Fill event details
4. Set pricing in INR
5. Publish event
6. Verify in Supabase Studio
```

#### Flow 2: Pool Payment (Member)
```
1. Login as member@test.com
2. Browse events
3. Join an event
4. Create/join payment pool
5. Pay using Razorpay test card
6. Verify payment in dashboard
```

#### Flow 3: Offline Mode
```
1. Open app
2. Load some events
3. Turn off WiFi/data
4. Verify app still works
5. Create a hazard report offline
6. Turn on WiFi
7. Verify sync happened
```

### 8.3 Run Tests

```bash
# Unit tests
pnpm test

# E2E tests (requires running app)
pnpm test:e2e

# Specific package
pnpm --filter mobile test
pnpm --filter shared test
```

---

## Step 9: Development Workflow

### 9.1 Daily Workflow

```bash
# Start of day
cd raftup
git pull origin develop
pnpm install              # If dependencies changed
pnpm db:start             # Start Supabase
pnpm dev                  # Start all dev servers

# During development
# - Make changes
# - Hot reload handles most updates
# - Press 'r' in Expo to full reload

# End of day
git add .
git commit -m "feat: your changes"
git push origin feature/your-branch
pnpm db:stop              # Stop Supabase
```

### 9.2 Database Changes

```bash
# Create a new migration
supabase migration new add_new_column

# Edit the migration file in supabase/migrations/

# Apply migration
supabase db push

# If things go wrong, reset
supabase db reset
```

### 9.3 Adding Edge Functions

```bash
# Create new function
supabase functions new my-function

# Edit supabase/functions/my-function/index.ts

# Test locally
curl -X POST http://127.0.0.1:54321/functions/v1/my-function \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY"
```

---

## Step 10: Troubleshooting

### Common Issues

#### Docker not running
```
Error: Cannot connect to the Docker daemon
```
**Solution:** Start Docker Desktop

#### Port already in use
```
Error: Port 54321 is already in use
```
**Solution:**
```bash
supabase stop
# or find and kill process
lsof -i :54321
kill -9 <PID>
```

#### Expo can't connect to device
```
Error: Could not connect to development server
```
**Solution:**
- Ensure phone and computer on same WiFi
- Try: `npx expo start --tunnel`
- Check firewall settings

#### WatermelonDB sync issues
```
Error: Sync failed
```
**Solution:**
```bash
# Reset local database
# In app: Settings → Developer → Reset Local DB
```

#### Razorpay test mode not working
```
Error: Invalid key
```
**Solution:**
- Ensure using test mode keys (start with `rzp_test_`)
- Check key is correctly copied (no extra spaces)

---

## Environment Files Reference

### Root `.env.local`
```env
# Supabase (Local)
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=your-local-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-local-service-key

# Razorpay (Test Mode)
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# Development
NODE_ENV=development
```

### Mobile App `.env.local`
```env
# API
EXPO_PUBLIC_SUPABASE_URL=http://192.168.1.100:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxx

# Mapbox
EXPO_PUBLIC_MAPBOX_TOKEN=pk.xxxxx

# Development
EXPO_PUBLIC_API_MOCK=true
```

---

## Summary

### What You Can Test Locally

| Feature | Local Support | Notes |
|---------|---------------|-------|
| ✅ User Authentication | Full | Supabase Auth local |
| ✅ Database CRUD | Full | PostgreSQL local |
| ✅ Event Creation | Full | Works offline too |
| ✅ Pool Payments | Full | Razorpay test mode |
| ✅ Offline Mode | Full | WatermelonDB |
| ✅ Maps | Full | Mapbox works |
| ✅ Edge Functions | Full | Local server |
| ✅ File Uploads | Full | Local storage |
| ⚠️ Push Notifications | Partial | Need device |
| ⚠️ SMS Alerts | Partial | Use Twilio test |
| ⚠️ Real Water Data | Mock | Use mock API |

### Local vs Production

| Aspect | Local | Production |
|--------|-------|------------|
| Database | Docker PostgreSQL | Supabase Cloud |
| Auth | Local Supabase | Supabase Cloud |
| Storage | Local filesystem | Cloudflare R2 |
| Functions | Local Deno | Supabase Edge |
| Payments | Razorpay Test | Razorpay Live |
| Water API | Mock JSON | India-WRIS |

---

**You're all set to develop locally!** 🚀

The entire app can run on your machine without any cloud deployment. Deploy to production only when you're ready.
