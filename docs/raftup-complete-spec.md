# RaftUp - Complete Product Specification v2.0

## Executive Summary

**RaftUp** is a cross-platform social ecosystem for river rafting that bridges the gap between professional organizers and the rafting community through high-reliability tools for event management, **safety**, and group finance.

### What's New in v2.0 (Gemini Enhancements)
| Feature | Original | Enhanced |
|---------|----------|----------|
| **Safety** | Basic emergency contact | USGS water alerts, heartbeat monitoring, crowdsourced hazards |
| **Offline** | Not addressed | WatermelonDB with full offline-first architecture |
| **Maps** | Basic location | Mapbox with river bathymetry & hazard layers |
| **Payments** | Equal splits | Uneven splits, escrow until event date, auto-refunds |
| **Agent Roles** | 6 generic agents | 5 specialized domain agents |

---

## 1. Core Pillars

### 1.1 🛡️ Safety First (Offline-Capable)

This is the **key differentiator** that Gemini correctly identified as missing. River rafting happens in remote areas with poor connectivity—safety features MUST work offline.

#### USGS Water Alert System
```
┌─────────────────────────────────────────────────────────────┐
│                 RIVER CONDITIONS DASHBOARD                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Colorado River - Glenwood Canyon Section                   │
│  Last Updated: 5 min ago (cached offline)                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  FLOW RATE                    SAFETY LEVEL          │    │
│  │  ████████████░░░░░            🟡 MODERATE           │    │
│  │  2,450 CFS                                          │    │
│  │  ▲ +15% from yesterday                              │    │
│  │                                                      │    │
│  │  Recommended: Class III+ experience                 │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ⚠️ ACTIVE ALERTS                                           │
│  • High water advisory until Aug 18                         │
│  • New strainer reported at Mile 12.3 (2 days ago)         │
│                                                              │
│  📊 7-Day Flow Forecast                                     │
│  [Chart showing projected CFS levels]                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Data Sources**:
- USGS National Water Information System API
- National Weather Service river forecasts
- Crowdsourced hazard reports (see below)

#### Digital Liability Waivers
```yaml
Waiver System:
  - Mandatory e-signature before event confirmation
  - Stored with timestamp and IP (legal compliance)
  - Offline-capable: Sign on device, sync when connected
  - Organizer dashboard shows waiver status per participant
  - Auto-reminder 48h before event if not signed
```

#### Emergency Heartbeat System
```
┌───────────────────────────────────────────────────────────────┐
│                    SAFETY HEARTBEAT FLOW                       │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│   [Trip Starts]                                                │
│        │                                                       │
│        ▼                                                       │
│   Organizer taps "Start Trip" ──▶ Server records start time   │
│        │                                                       │
│        ▼                                                       │
│   Expected end: start + duration + 2hr buffer                  │
│        │                                                       │
│        ├──────────────────────────────────────┐                │
│        ▼                                      ▼                │
│   [Trip Ends Normally]              [Buffer Expires]           │
│   Organizer taps "Close Trip"       No "Close" received        │
│        │                                      │                │
│        ▼                                      ▼                │
│   ✅ Trip logged                    ⚠️ ALERT SEQUENCE          │
│   Stats updated                          │                     │
│                                          ├─▶ SMS to Organizer  │
│                                          │   "Please check in" │
│                                          │                     │
│                                          ├─▶ +30min: SMS to    │
│                                          │   Emergency Contacts │
│                                          │                     │
│                                          └─▶ +1hr: Alert to    │
│                                              All Participants   │
│                                                                │
└───────────────────────────────────────────────────────────────┘
```

**Implementation**:
```javascript
// Supabase Edge Function - Safety Heartbeat Cron
// Runs every 15 minutes

const checkOverdueTrips = async () => {
  const overdueTrips = await supabase
    .from('active_trips')
    .select('*, organizer:users(*), event:events(*)')
    .lt('expected_end_with_buffer', new Date().toISOString())
    .is('closed_at', null);

  for (const trip of overdueTrips) {
    const alertLevel = calculateAlertLevel(trip);
    
    if (alertLevel === 1) {
      await sendSMS(trip.organizer.phone, 
        `RaftUp Safety: Please close your trip "${trip.event.title}" or respond to confirm you're safe.`);
    } else if (alertLevel === 2) {
      await alertEmergencyContacts(trip);
    } else if (alertLevel === 3) {
      await alertAllParticipants(trip);
    }
  }
};
```

#### Crowdsourced Hazard Reporting
```
┌─────────────────────────────────────────┐
│         REPORT HAZARD                   │
├─────────────────────────────────────────┤
│                                         │
│  📍 Drop pin on map or use current GPS  │
│                                         │
│  Hazard Type:                           │
│  ○ Strainer (fallen tree)              │
│  ○ New rapid/hydraulic                 │
│  ○ Low-head dam                        │
│  ● Rock/boulder                        │
│  ○ Debris                              │
│  ○ Other                               │
│                                         │
│  Severity:                              │
│  [🟢 Low] [🟡 Medium] [🔴 High]        │
│                                         │
│  📸 Add Photo (optional)                │
│  [Take Photo] [Upload]                  │
│                                         │
│  Notes:                                 │
│  ┌─────────────────────────────────┐   │
│  │ Large boulder mid-channel,      │   │
│  │ visible at flows under 2000 CFS │   │
│  └─────────────────────────────────┘   │
│                                         │
│  [Submit Report]                        │
│                                         │
└─────────────────────────────────────────┘
```

**Hazard Data Model**:
```sql
CREATE TABLE river_hazards (
  id UUID PRIMARY KEY,
  reporter_id UUID REFERENCES users(id),
  location GEOGRAPHY(POINT) NOT NULL,
  river_section_id UUID REFERENCES river_sections(id),
  
  hazard_type ENUM('strainer', 'rapid', 'dam', 'rock', 'debris', 'other'),
  severity ENUM('low', 'medium', 'high'),
  description TEXT,
  photo_urls TEXT[],
  
  -- Crowdsource validation
  confirmations INT DEFAULT 1,
  disputes INT DEFAULT 0,
  
  -- Lifecycle
  status ENUM('active', 'resolved', 'disputed') DEFAULT 'active',
  reported_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  
  -- Offline support
  synced_at TIMESTAMP,
  local_id VARCHAR(50) -- For offline-created records
);
```

---

### 1.2 💰 Financial Fluidity

#### Enhanced "Raft Pool" System

**Key Improvements from Gemini**:
1. **Uneven splits** - Real groups don't split evenly ("I'll cover the cooler rental")
2. **Escrow holding** - Funds held until event date (protects participants)
3. **Auto-refunds** - Automatic when trip canceled or minimum not met

```
┌─────────────────────────────────────────────────────────────┐
│                    RAFT POOL - ADVANCED                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Weekend Colorado Adventure                                  │
│  Created by: Sarah M.                                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  POOL BREAKDOWN                                      │    │
│  │                                                      │    │
│  │  Base Event Cost:           $800.00                 │    │
│  │  + Cooler Rental:           $50.00                  │    │
│  │  + Lunch Catering:          $150.00                 │    │
│  │  ─────────────────────────────────                  │    │
│  │  TOTAL:                     $1,000.00               │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  SPLIT TYPE: [Equal] [●Custom] [Itemized]                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  CONTRIBUTIONS                                       │    │
│  │                                                      │    │
│  │  Sarah M. (organizer)                               │    │
│  │  └─ Base: $200 + Cooler: $50 = $250     ✅ PAID    │    │
│  │                                                      │    │
│  │  John D.                                            │    │
│  │  └─ Base: $200 + Lunch: $75 = $275      ✅ PAID    │    │
│  │                                                      │    │
│  │  Mike R.                                            │    │
│  │  └─ Base: $200 + Lunch: $75 = $275      ⏳ PENDING │    │
│  │                                                      │    │
│  │  Lisa K.                                            │    │
│  │  └─ Base: $200 = $200                   ⏳ PENDING │    │
│  │                                                      │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  ESCROW STATUS                                               │
│  ████████████░░░░░░░░ 52.5% ($525 / $1,000)                │
│                                                              │
│  💰 Funds held in escrow until: Aug 15, 2024 9:00 AM       │
│  ⚠️  Auto-refund if minimum (4 people) not met by Aug 10   │
│                                                              │
│  [Invite More] [Adjust Splits] [Send Reminders]             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Escrow & Auto-Refund Logic**:
```javascript
// Pool State Machine
const poolStates = {
  COLLECTING: 'collecting',      // Accepting contributions
  FUNDED: 'funded',              // Target reached, awaiting event
  RELEASED: 'released',          // Funds sent to organizer (event started)
  REFUNDED: 'refunded',          // Auto or manual refund
  PARTIAL_REFUND: 'partial'      // Event completed with adjustments
};

// Auto-refund triggers
const autoRefundConditions = [
  {
    condition: 'ADMIN_CANCEL',
    action: 'Full refund to all contributors'
  },
  {
    condition: 'MINIMUM_NOT_MET',
    trigger: '48 hours before event',
    action: 'Full refund if participants < event.min_participants'
  },
  {
    condition: 'DEADLINE_PASSED',
    trigger: 'Pool deadline expires',
    action: 'Refund if target not reached'
  }
];

// Stripe Connect fund flow
const poolFundFlow = {
  contribution: 'User pays → Stripe → Platform Hold',
  release: 'Event starts → Platform Hold → Organizer Connected Account',
  refund: 'Condition met → Platform Hold → User Original Payment Method'
};
```

---

### 1.3 🏆 Community & Gamification

#### River Miles Tracker (GPS-Based)
```
┌─────────────────────────────────────────┐
│         YOUR RIVER JOURNEY              │
├─────────────────────────────────────────┤
│                                         │
│  🌊 LIFETIME STATS                      │
│  ┌─────────────────────────────────┐   │
│  │                                 │   │
│  │   247.5 miles                   │   │
│  │   Total River Miles             │   │
│  │                                 │   │
│  │   ┌─────┬─────┬─────┬─────┐    │   │
│  │   │ I-II│ III │ IV  │ V   │    │   │
│  │   │ 120 │ 85  │ 35  │ 7.5 │    │   │
│  │   └─────┴─────┴─────┴─────┘    │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  📈 THIS SEASON                         │
│  ████████████████░░░░ 82.3 mi          │
│  Goal: 100 miles                        │
│                                         │
│  🏅 RECENT BADGES                       │
│  [Century Club] [Class IV+] [Explorer] │
│                                         │
│  🗺️ RIVERS CONQUERED                   │
│  • Colorado (Glenwood) - 45 mi         │
│  • Arkansas (Browns Canyon) - 38 mi    │
│  • Gauley (WV) - 12 mi                 │
│  +8 more rivers                         │
│                                         │
└─────────────────────────────────────────┘
```

#### Badge System
```yaml
Badges:
  participation:
    - name: "First Splash"
      criteria: Complete first event
      icon: 💦
      
    - name: "River Rat"
      criteria: Complete 10 events
      icon: 🐀
      
    - name: "Century Club"
      criteria: Log 100 river miles
      icon: 💯

  skill:
    - name: "Class V Conqueror"
      criteria: Complete a Class V rapid
      icon: ⚡
      
    - name: "First Flip"
      criteria: Survive your first capsize
      icon: 🔄
      
    - name: "Multi-Day Master"
      criteria: Complete a 3+ day expedition
      icon: 🏕️

  safety:
    - name: "Safety Swiftie"
      criteria: Report 5 verified hazards
      icon: 🛡️
      
    - name: "First Responder"
      criteria: Complete swift water rescue training
      icon: 🚑
      
    - name: "Weather Watcher"
      criteria: Check conditions before 20 events
      icon: 🌤️

  community:
    - name: "Storyteller"
      criteria: Share 50 trip photos
      icon: 📸
      
    - name: "Mentor"
      criteria: Invite 10 new members
      icon: 🎓
      
    - name: "Reliable Rafter"
      criteria: 0 no-shows in 15+ events
      icon: ⭐
```

---

## 2. Technical Architecture

### 2.1 Updated Tech Stack

| Layer | Original | Enhanced (Gemini) | Rationale |
|-------|----------|-------------------|-----------|
| **Frontend** | React Native | React Native + **Expo** | Easier builds, OTA updates |
| **Offline DB** | None | **WatermelonDB** | High-performance sync, works offline |
| **Backend** | Node/Express | **Fastify on Supabase Edge** | Faster, serverless, built-in auth |
| **Database** | PostgreSQL | PostgreSQL + **Supabase RLS** | Row Level Security built-in |
| **Maps** | React Native Maps | **Mapbox** | Custom river layers, offline maps |
| **Storage** | AWS S3 | **Cloudflare R2** | 80% cheaper, S3-compatible |

### 2.2 System Architecture

```mermaid
graph TD
    subgraph "Client Layer"
        Mobile[React Native + Expo]
        Web[React Native Web]
        Mobile <--> LocalDB[(WatermelonDB)]
        Web <--> LocalDB
    end

    LocalDB <--> Sync[Sync Engine]
    Sync <--> API[Supabase Edge Functions]

    subgraph "External Integrations"
        API <--> Stripe[Stripe Connect]
        API <--> USGS[USGS Water Data API]
        API <--> Twilio[Twilio SMS/Voice]
        API <--> Weather[Weather API]
        API <--> Mapbox[Mapbox API]
    end

    subgraph "Data Layer"
        API <--> Postgres[(Supabase PostgreSQL)]
        API <--> R2[Cloudflare R2 Storage]
        API <--> Redis[(Redis Cache)]
    end

    subgraph "Safety Infrastructure"
        Cron[Safety Heartbeat Cron] --> API
        Cron --> Twilio
    end

    subgraph "Analytics & Monitoring"
        API --> Mixpanel[Mixpanel Analytics]
        API --> Sentry[Sentry Error Tracking]
    end
```

### 2.3 Offline-First Architecture

**Why This Matters**: River locations have poor/no cellular coverage. The app MUST work offline.

```
┌─────────────────────────────────────────────────────────────────┐
│                    OFFLINE-FIRST DATA FLOW                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐                                           │
│  │   USER ACTION    │                                           │
│  │  (e.g., Sign     │                                           │
│  │   waiver)        │                                           │
│  └────────┬─────────┘                                           │
│           │                                                      │
│           ▼                                                      │
│  ┌──────────────────┐     ┌──────────────────────────────┐     │
│  │  WatermelonDB    │     │   SYNC QUEUE                  │     │
│  │  (Local SQLite)  │────▶│   - Pending changes           │     │
│  │                  │     │   - Conflict resolution       │     │
│  │  • Events        │     │   - Retry logic               │     │
│  │  • Bookings      │     └──────────────┬───────────────┘     │
│  │  • Waivers       │                    │                      │
│  │  • Hazards       │                    ▼                      │
│  │  • User data     │     ┌──────────────────────────────┐     │
│  └──────────────────┘     │   CONNECTIVITY CHECK          │     │
│                           │   Online? ───────────────────▶│     │
│                           └──────────────┬───────────────┘     │
│                                          │                      │
│                           ┌──────────────▼───────────────┐     │
│                           │   SUPABASE REALTIME SYNC      │     │
│                           │   - Push local changes        │     │
│                           │   - Pull remote updates       │     │
│                           │   - Resolve conflicts         │     │
│                           └──────────────────────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**WatermelonDB Schema**:
```javascript
// model/Event.js
import { Model } from '@nozbe/watermelondb';
import { field, date, children, relation } from '@nozbe/watermelondb/decorators';

class Event extends Model {
  static table = 'events';
  static associations = {
    bookings: { type: 'has_many', foreignKey: 'event_id' },
    organizer: { type: 'belongs_to', key: 'organizer_id' },
  };

  @field('title') title;
  @field('description') description;
  @field('river_name') riverName;
  @field('difficulty_level') difficultyLevel;
  @date('start_date') startDate;
  @field('base_price') basePrice;
  @field('max_participants') maxParticipants;
  
  // Sync metadata
  @field('server_id') serverId;
  @date('synced_at') syncedAt;
  @field('is_pending_sync') isPendingSync;
  
  @children('bookings') bookings;
  @relation('users', 'organizer_id') organizer;
}
```

### 2.4 Mapbox Integration

**Custom Layers for River Rafting**:

```javascript
// MapboxRiverView.jsx
import MapboxGL from '@rnmapbox/maps';

const RiverMapView = ({ riverSection, hazards, putInPoint, takeOutPoint }) => {
  return (
    <MapboxGL.MapView style={styles.map}>
      {/* River course line */}
      <MapboxGL.ShapeSource id="river-course" shape={riverSection.geoJson}>
        <MapboxGL.LineLayer
          id="river-line"
          style={{
            lineColor: '#0077B6',
            lineWidth: 4,
            lineCap: 'round',
          }}
        />
      </MapboxGL.ShapeSource>

      {/* Hazard markers */}
      <MapboxGL.ShapeSource id="hazards" shape={hazardsToGeoJson(hazards)}>
        <MapboxGL.SymbolLayer
          id="hazard-icons"
          style={{
            iconImage: ['get', 'hazardIcon'],
            iconSize: 0.8,
            iconAllowOverlap: true,
          }}
        />
      </MapboxGL.ShapeSource>

      {/* Rapids markers with difficulty */}
      <MapboxGL.ShapeSource id="rapids" shape={riverSection.rapids}>
        <MapboxGL.CircleLayer
          id="rapid-circles"
          style={{
            circleColor: [
              'match', ['get', 'class'],
              'I', '#40916C',
              'II', '#40916C',
              'III', '#FFB627',
              'IV', '#FF6B35',
              'V', '#E63946',
              '#666'
            ],
            circleRadius: 12,
          }}
        />
      </MapboxGL.ShapeSource>

      {/* Put-in / Take-out markers */}
      <MapboxGL.PointAnnotation id="put-in" coordinate={putInPoint}>
        <View style={styles.putInMarker}>
          <Text>🚗 PUT IN</Text>
        </View>
      </MapboxGL.PointAnnotation>

      <MapboxGL.PointAnnotation id="take-out" coordinate={takeOutPoint}>
        <View style={styles.takeOutMarker}>
          <Text>🏁 TAKE OUT</Text>
        </View>
      </MapboxGL.PointAnnotation>
    </MapboxGL.MapView>
  );
};
```

**Offline Map Downloads**:
```javascript
// Download river section maps for offline use
const downloadOfflinePack = async (riverSection) => {
  const bounds = calculateBounds(riverSection.coordinates);
  
  await MapboxGL.offlineManager.createPack({
    name: `river-${riverSection.id}`,
    styleURL: MapboxGL.StyleURL.Outdoors,
    bounds: [bounds.sw, bounds.ne],
    minZoom: 10,
    maxZoom: 16,
  });
};
```

---

## 3. Enhanced Agent Pipeline

Gemini's suggestion to reorganize agents by **domain expertise** rather than **tech layer** is excellent:

### 3.1 Agent Roles (Revised)

```
┌─────────────────────────────────────────────────────────────────┐
│                    AGENT SPECIALIZATION                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    ARCHITECT AGENT                      │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Database schema design & migrations                  │     │
│  │  • API contract design (OpenAPI spec)                   │     │
│  │  • Architecture Decision Records (ADRs)                 │     │
│  │  • System integration planning                          │     │
│  │  • Performance & scalability design                     │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /docs/adr/*, /api/openapi.yaml, /db/migrations/*      │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    DEVOPS AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Infrastructure as Code (Terraform)                   │     │
│  │  • CI/CD pipelines (GitHub Actions)                     │     │
│  │  • Supabase project setup & RLS policies                │     │
│  │  • Expo EAS build configuration                         │     │
│  │  • Monitoring & alerting setup                          │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /infrastructure/*, /.github/workflows/*, /eas.json    │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    MOBILE AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • React Native + Expo app structure                    │     │
│  │  • WatermelonDB offline-first implementation            │     │
│  │  • Mapbox integration with custom layers                │     │
│  │  • GPS tracking for river miles                         │     │
│  │  • Push notifications                                   │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /app/*, /src/screens/*, /src/db/*, /src/maps/*        │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    FINTECH AGENT                        │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • Stripe Connect marketplace setup                     │     │
│  │  • Organizer onboarding flow                           │     │
│  │  • Raft Pool escrow logic                              │     │
│  │  • Auto-refund system                                   │     │
│  │  • Payout scheduling                                    │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /api/payments/*, /src/screens/payment/*,              │     │
│  │  /supabase/functions/stripe-webhooks/*                 │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │                    SAFETY AGENT                         │     │
│  │  ─────────────────────────────────────────────────────  │     │
│  │  • USGS Water Data API integration                      │     │
│  │  • Weather API integration                              │     │
│  │  • Twilio SMS/Voice for alerts                         │     │
│  │  • Emergency heartbeat cron job                         │     │
│  │  • Hazard reporting system                              │     │
│  │  • Digital waiver system                                │     │
│  │                                                         │     │
│  │  Deliverables:                                          │     │
│  │  /api/safety/*, /supabase/functions/heartbeat/*,       │     │
│  │  /src/screens/safety/*, /src/components/hazard/*       │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Agent Coordination Protocol

```yaml
Coordination:

  shared_contracts:
    - /docs/api-contract.yaml       # OpenAPI spec (Architect owns)
    - /docs/db-schema.sql           # Database schema (Architect owns)
    - /src/types/index.ts           # Shared TypeScript types
    - /docs/adr/                    # Architecture decisions

  dependencies:
    Mobile → Architect:    "Need API contract before building screens"
    Fintech → Architect:   "Need payment tables schema"
    Safety → Architect:    "Need hazard/waiver table design"
    DevOps → All:          "CI/CD serves all agents"
    Safety → DevOps:       "Need cron job infrastructure"
    Mobile → Fintech:      "Need payment UI components"
    Mobile → Safety:       "Need hazard map components"

  sync_points:
    phase_1:               # Week 1-2
      - Architect: Schema + API contract complete
      - DevOps: Supabase project + CI/CD ready
      
    phase_2:               # Week 3-4
      - Mobile: Navigation + offline DB setup
      - Fintech: Stripe Connect integration
      - Safety: USGS API integration
      
    phase_3:               # Week 5-6
      - Integration testing across all agents
      - End-to-end flows validated

  communication:
    - Shared GitHub repo with protected main
    - Feature branches per agent
    - PR reviews cross-agent for integration points
    - Async updates in shared doc
```

---

## 4. Deployment Strategy

### 4.1 Infrastructure Providers (Final Selection)

| Component | Provider | Cost Estimate |
|-----------|----------|---------------|
| **Database** | Supabase Pro | $25/mo |
| **Auth** | Supabase Auth | Included |
| **Edge Functions** | Supabase | Included (500K/mo) |
| **Web Hosting** | Vercel Pro | $20/mo |
| **Mobile Builds** | Expo EAS | $99/mo (Production) |
| **Media Storage** | Cloudflare R2 | ~$5/mo |
| **Maps** | Mapbox | Free tier (50K loads) |
| **SMS/Alerts** | Twilio | ~$20/mo |
| **Payments** | Stripe | 2.9% + $0.30/txn |
| **Monitoring** | Mixpanel + Sentry | Free tiers |
| **Total** | | **~$170/mo + txn fees** |

### 4.2 Deployment Pipeline

```yaml
# .github/workflows/deploy.yml

name: Deploy RaftUp

on:
  push:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm test
      - name: Type check
        run: npm run typecheck

  deploy-api:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - name: Deploy Supabase Functions
        run: supabase functions deploy
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_TOKEN }}

  deploy-web:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT }}
          vercel-args: ${{ github.ref == 'refs/heads/main' && '--prod' || '' }}

  deploy-mobile:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      - name: Build and Submit
        run: eas build --platform all --auto-submit --non-interactive
```

### 4.3 Blue-Green Deployment

```
┌─────────────────────────────────────────────────────────────┐
│                  BLUE-GREEN DEPLOYMENT                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  CURRENT STATE: Blue is LIVE                                │
│                                                              │
│  ┌─────────────────┐         ┌─────────────────┐           │
│  │   BLUE (v1.2)   │  ◀───── │   LOAD          │           │
│  │   🟢 LIVE       │         │   BALANCER      │           │
│  │                 │         │                 │           │
│  │  api.raftup.app │         │  raftup.app     │           │
│  └─────────────────┘         └────────┬────────┘           │
│                                       │                     │
│  ┌─────────────────┐                  │                     │
│  │   GREEN (v1.3)  │                  │                     │
│  │   🟡 STAGING    │ ─ ─ ─ ─ ─ ─ ─ ─ ┘                     │
│  │                 │  (ready to switch)                     │
│  │  staging.raft.. │                                        │
│  └─────────────────┘                                        │
│                                                              │
│  DEPLOYMENT STEPS:                                          │
│  1. Deploy v1.3 to Green                                    │
│  2. Run smoke tests on Green                                │
│  3. Switch load balancer to Green                           │
│  4. Monitor for 15 minutes                                  │
│  5. If issues: instant rollback to Blue                     │
│  6. If stable: Blue becomes next staging                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Database Schema (Complete)

```sql
-- ============================================
-- CORE TABLES
-- ============================================

-- Users (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  display_name VARCHAR(100),
  avatar_url TEXT,
  bio TEXT,
  location GEOGRAPHY(POINT),
  experience_level VARCHAR(20) CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  
  -- Stats (denormalized for performance)
  total_events INT DEFAULT 0,
  total_river_miles DECIMAL(10,2) DEFAULT 0,
  
  -- Role
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('guest', 'member', 'admin')),
  
  -- Organizer-specific
  organization_name VARCHAR(255),
  is_verified_organizer BOOLEAN DEFAULT FALSE,
  stripe_connect_id VARCHAR(255),
  
  -- Safety
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- EVENTS
-- ============================================

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Basic Info
  title VARCHAR(255) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  
  -- Location
  river_name VARCHAR(255) NOT NULL,
  river_section VARCHAR(255),
  put_in_location GEOGRAPHY(POINT),
  take_out_location GEOGRAPHY(POINT),
  meeting_point GEOGRAPHY(POINT),
  meeting_address TEXT,
  
  -- Schedule
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  estimated_duration_hours DECIMAL(4,1),
  
  -- Difficulty & Requirements
  difficulty_level VARCHAR(10) CHECK (difficulty_level IN ('I', 'II', 'III', 'IV', 'V', 'V+')),
  min_age INT,
  swimming_required BOOLEAN DEFAULT TRUE,
  experience_required VARCHAR(20),
  
  -- Capacity
  min_participants INT DEFAULT 1,
  max_participants INT NOT NULL,
  
  -- Pricing
  base_price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  early_bird_price DECIMAL(10,2),
  early_bird_deadline TIMESTAMP,
  
  -- Status
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP
);

-- ============================================
-- BOOKINGS & WAIVERS
-- ============================================

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  
  -- Payment
  amount_paid DECIMAL(10,2),
  payment_intent_id VARCHAR(255),
  pool_contribution_id UUID,
  
  -- Waiver
  waiver_signed_at TIMESTAMP,
  waiver_signature TEXT,
  waiver_ip_address INET,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(event_id, user_id)
);

CREATE TABLE waivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) NOT NULL,
  
  waiver_version VARCHAR(20) NOT NULL,
  waiver_text TEXT NOT NULL,
  
  signed_at TIMESTAMP NOT NULL,
  signature_data TEXT NOT NULL,  -- Base64 encoded signature image
  signer_ip INET,
  signer_device TEXT,
  
  -- Legal compliance
  full_legal_name VARCHAR(255) NOT NULL,
  date_of_birth DATE,
  
  UNIQUE(booking_id)
);

-- ============================================
-- PAYMENT POOLS
-- ============================================

CREATE TABLE payment_pools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  creator_id UUID REFERENCES profiles(id) NOT NULL,
  
  name VARCHAR(255),
  total_target DECIMAL(10,2) NOT NULL,
  collected_amount DECIMAL(10,2) DEFAULT 0,
  
  -- Split type
  split_type VARCHAR(20) DEFAULT 'equal' CHECK (split_type IN ('equal', 'custom', 'itemized')),
  
  -- Escrow
  status VARCHAR(20) DEFAULT 'collecting' CHECK (status IN ('collecting', 'funded', 'released', 'refunded', 'partial_refund')),
  escrow_release_date TIMESTAMP,  -- Usually event start date
  
  -- Deadlines
  contribution_deadline TIMESTAMP,
  auto_refund_if_not_met BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE pool_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_id UUID REFERENCES payment_pools(id) NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  amount_assigned DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0,
  
  -- For itemized splits
  items JSONB,  -- [{name: "Cooler", amount: 50}, ...]
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'refunded')),
  payment_intent_id VARCHAR(255),
  
  paid_at TIMESTAMP,
  refunded_at TIMESTAMP,
  
  UNIQUE(pool_id, user_id)
);

-- ============================================
-- SAFETY
-- ============================================

CREATE TABLE active_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  started_at TIMESTAMP NOT NULL,
  expected_end TIMESTAMP NOT NULL,
  buffer_minutes INT DEFAULT 120,
  
  closed_at TIMESTAMP,
  
  -- Alert tracking
  alert_level INT DEFAULT 0,  -- 0=none, 1=organizer notified, 2=contacts notified, 3=all notified
  last_alert_at TIMESTAMP,
  
  UNIQUE(event_id)
);

CREATE TABLE river_hazards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES profiles(id) NOT NULL,
  
  location GEOGRAPHY(POINT) NOT NULL,
  river_name VARCHAR(255) NOT NULL,
  
  hazard_type VARCHAR(50) CHECK (hazard_type IN ('strainer', 'rapid', 'dam', 'rock', 'debris', 'other')),
  severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high')),
  description TEXT,
  photo_urls TEXT[],
  
  -- Crowdsource validation
  confirmations INT DEFAULT 1,
  disputes INT DEFAULT 0,
  
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'disputed')),
  
  reported_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  
  -- For offline sync
  local_id VARCHAR(50),
  synced_at TIMESTAMP
);

-- ============================================
-- COMMUNITY
-- ============================================

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) NOT NULL,
  event_id UUID REFERENCES events(id),  -- Optional link to event
  
  content TEXT,
  media_urls TEXT[],
  location GEOGRAPHY(POINT),
  river_name VARCHAR(255),
  
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE follows (
  follower_id UUID REFERENCES profiles(id),
  following_id UUID REFERENCES profiles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id)
);

CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  badge_type VARCHAR(50) NOT NULL,
  badge_name VARCHAR(100) NOT NULL,
  
  earned_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, badge_type)
);

-- ============================================
-- ROW LEVEL SECURITY (Supabase)
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_pools ENABLE ROW LEVEL SECURITY;

-- Users can read all profiles but only update their own
CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Events: Anyone can read published, organizers can manage their own
CREATE POLICY "Published events are viewable by everyone" ON events
  FOR SELECT USING (status = 'published' OR organizer_id = auth.uid());

CREATE POLICY "Organizers can create events" ON events
  FOR INSERT WITH CHECK (organizer_id = auth.uid());

CREATE POLICY "Organizers can update own events" ON events
  FOR UPDATE USING (organizer_id = auth.uid());

-- Bookings: Users can see and manage their own
CREATE POLICY "Users can view own bookings" ON bookings
  FOR SELECT USING (user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM events WHERE events.id = bookings.event_id AND events.organizer_id = auth.uid()));

CREATE POLICY "Users can create own bookings" ON bookings
  FOR INSERT WITH CHECK (user_id = auth.uid());
```

---

## 6. Summary: What Changed

| Aspect | Original Spec | Enhanced Spec |
|--------|---------------|---------------|
| **Safety** | Emergency contact only | USGS alerts, heartbeat monitoring, hazard reporting, digital waivers |
| **Offline** | Not addressed | WatermelonDB + Supabase sync, offline maps |
| **Maps** | Basic pins | Mapbox with river layers, hazards, rapids, bathymetry |
| **Payments** | Equal splits | Uneven/itemized splits, escrow, auto-refunds |
| **Backend** | Generic Node/Express | Fastify on Supabase Edge Functions |
| **Storage** | AWS S3 | Cloudflare R2 (80% cheaper) |
| **Agents** | 6 tech-layer agents | 5 domain-expert agents |
| **Deployment** | Multiple options | Supabase + Vercel + Expo EAS (simplified) |

**Gemini's suggestions were valuable because they**:
1. Identified the critical **offline requirement** for river locations
2. Added domain-specific **safety features** that differentiate the app
3. Improved the **payment pool** with real-world group dynamics (uneven splits)
4. Suggested **Mapbox** for custom river data visualization
5. Reorganized agents by **domain expertise** for better ownership

---

*Document Version: 2.0*  
*Contributors: Claude (original), Gemini (enhancements), Merged by Claude*
