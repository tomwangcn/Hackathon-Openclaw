# OpenScouter

AI-powered accessibility testing platform that connects businesses with neurodivergent and disabled testers for real-world usability insights. Sessions are AI-facilitated, recorded, and synthesized into WCAG 2.2-mapped reports with actionable findings.

## Architecture

```
Frontend (React + Vite)        Backend (Express + Prisma)
├── Landing page               ├── AI Agents
├── Business portal            │   ├── Study Designer
│   ├── Dashboard              │   ├── Live Facilitator
│   ├── Study Builder          │   └── Report Generator
│   └── Reports                ├── LLM Service
├── Tester portal              │   ├── OpenClaw WebSocket (primary)
│   ├── Dashboard              │   ├── FLock API (fallback)
│   ├── Marketplace            │   └── OpenAI (last resort)
│   ├── Live Session           ├── Services
│   ├── Session Feedback       │   ├── Sessions & Orchestration
│   └── Session Report         │   ├── Emotions & Interactions
└── Auth (Business/Tester)     │   ├── Marketplace
                               │   ├── Jira Integration
                               │   └── Notifications
                               ├── Telegram Bot
                               └── SQLite (Prisma ORM)
```

## Tech Stack

**Frontend:** React 19, Vite 7, TailwindCSS 4, React Router, Radix UI

**Backend:** Express 5, Prisma (SQLite), JWT auth, WebSocket

**AI/LLM:** OpenClaw WebSocket, FLock API, OpenAI (fallback chain)

**Integrations:** Jira (ticket creation), Telegram (tester notifications)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install

# Set up environment
cp .env.example .env
# Edit .env with your API keys (FLOCK_API_KEY, OPENAI_API_KEY, etc.)

# Set up database
npx prisma generate
npx prisma db push

# Seed with demo data
npm run db:seed
```

### Run

```bash
# Terminal 1 - Backend (runs on http://localhost:3001)
cd server
npm run dev

# Terminal 2 - Frontend (runs on http://localhost:5173)
npm run dev
```

### Database

```bash
# Reset and re-seed
cd server
npm run db:reset

# Open Prisma Studio (GUI)
npx prisma studio

# Direct SQLite access
sqlite3 server/prisma/dev.db
```

## Key Features

- **Study Designer Agent** - AI-assisted creation of accessibility test plans with WCAG focus areas
- **Live Session** - Screen recording, webcam PiP, mouse tracking, and AI-facilitated task guidance (Latch Guide)
- **Emotion & Interaction Tracking** - Sentiment analysis and interaction heatmaps during sessions
- **Report Generation** - AI-synthesized reports with severity-scored findings mapped to WCAG 2.2
- **Jira Integration** - One-click ticket creation from accessibility findings
- **Tester Marketplace** - Testers browse and accept studies matching their neurodiversity profile
- **Telegram Bot** - Job notifications and session links sent directly to testers
- **SDG Alignment** - Tracks contributions to UN Sustainable Development Goals 8 and 10


## Environment Variables

See [`server/.env.example`](server/.env.example) for all configuration options including:

- `FLOCK_API_KEY` / `FLOCK_API_URL` - FLock LLM provider
- `OPENCLAW_WS_URL` - OpenClaw WebSocket LLM endpoint
- `OPENAI_API_KEY` - OpenAI fallback
- `TELEGRAM_BOT_TOKEN` - Telegram bot integration
- `JIRA_CLIENT_ID` / `JIRA_CLIENT_SECRET` - Jira OAuth

## License

Private - Hackathon project
