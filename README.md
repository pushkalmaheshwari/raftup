# 🌊 RaftUp

> River Rafting Event Organizer & Community Platform

RaftUp is a cross-platform mobile and web application for organizing river rafting events, building community, and managing group payments.

## Features

- 🎯 **Event Management** - Create, discover, and book rafting events
- 💰 **Raft Pools** - Group payment splitting with escrow
- 🛡️ **Safety First** - Water alerts, hazard reporting, emergency heartbeat
- 🗺️ **Offline Maps** - Works in remote river locations
- 🏆 **Gamification** - Badges, river miles tracking, leaderboards
- 👥 **Community** - Activity feed, discussions, photo sharing

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React Native + Expo |
| Offline DB | WatermelonDB |
| Backend | Supabase Edge Functions |
| Database | PostgreSQL (Supabase) |
| Payments | Razorpay + Route |
| Maps | Mapbox |
| Storage | Cloudflare R2 |

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+
- Docker (for local Supabase)
- Expo Go app (for mobile testing)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-org/raftup.git
cd raftup

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local
# Edit .env.local with your values

# Start Supabase locally
pnpm db:start

# Start the mobile app
pnpm dev:mobile
```

### Running Locally

```bash
# Terminal 1: Start Supabase
pnpm db:start

# Terminal 2: Start mock APIs (optional)
pnpm mock-api

# Terminal 3: Start mobile app
pnpm dev:mobile

# Or start everything at once
pnpm dev:all
```

## Project Structure

```
raftup/
├── apps/
│   ├── mobile/          # React Native + Expo app
│   └── web/             # Next.js web app
├── packages/
│   ├── shared/          # Shared types & utilities
│   └── ui/              # Shared UI components
├── supabase/
│   ├── functions/       # Edge Functions
│   ├── migrations/      # Database migrations
│   └── seed.sql         # Seed data
├── mocks/               # Mock API data
└── docs/                # Documentation
```

## Documentation

- [Product Specification](./docs/SPEC.md)
- [Local Development Guide](./docs/LOCAL_DEVELOPMENT.md)
- [Payment Gateway](./docs/PAYMENT_GATEWAY.md)
- [Agent Task Cards](./docs/AGENT_TASKS.md)

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev:mobile` | Start mobile app |
| `pnpm dev:web` | Start web app |
| `pnpm dev:all` | Start all services |
| `pnpm db:start` | Start local Supabase |
| `pnpm db:stop` | Stop local Supabase |
| `pnpm db:reset` | Reset database with seed data |
| `pnpm db:studio` | Open Supabase Studio |
| `pnpm test` | Run tests |
| `pnpm lint` | Run linter |
| `pnpm build` | Build all packages |

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Run tests: `pnpm test`
4. Commit: `git commit -m "feat: add my feature"`
5. Push: `git push origin feature/my-feature`
6. Open a Pull Request

## License

Private - All rights reserved
