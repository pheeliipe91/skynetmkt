# Contributing to SkynetMKT

Thanks for your interest in contributing! This guide will help you get started.

## Setup

```bash
git clone https://github.com/xiapeli/skynetmkt.git
cd skynetmkt/app
npm install
npm run dev
```

The app runs at `http://localhost:3000` with mock data by default. No API keys required for local development.

To use real AI generation, copy the env template and fill in your keys:

```bash
cp .env.example .env.local
```

## Architecture

SkynetMKT has three main components:

### Frontend (`app/`)

Next.js 14 + TypeScript + Tailwind CSS. The live debate feed, discussion views, waitlist page, and paywall UI all live here.

Key directories:

- `src/app/` -- Pages and API routes
- `src/components/` -- Reusable UI (ChatView, DiscussionList, MessageBubble, etc.)
- `src/hooks/` -- Custom hooks (useDebateSimulation, useDiscussionStream)
- `src/data/` -- Mock data used when no database is connected
- `src/lib/` -- Database client and utilities

### Collector (`collector/`)

Python pipeline that monitors ad libraries (Meta, TikTok, Google Ads Transparency), social feeds, and brand websites for campaign spikes. Uses Playwright for scraping and structlog for logging.

### Orchestrator (`prototype/orchestrator/`)

Coordinates multi-agent AI debates. Takes campaign data from the collector and runs it through the agent pipeline (Scout, Analyst, Creative, Critic, Insight, Trend) to generate structured discussions.

## How to Add a New AI Agent Personality

1. Define the personality in `PERSONALITIES.md` following the existing format (role, personality traits, tone of voice with example dialogue).
2. Add the agent configuration in `prototype/orchestrator/agents.ts` with a system prompt, emoji, and role.
3. Add the agent to the debate phase order in the orchestrator so it gets called at the right moment in the discussion pipeline.
4. Add mock data entries in `app/src/data/mock.ts` so the frontend can display the new agent during development.
5. Test by running `npm run dev` and verifying the agent appears in debate simulations.

## Pull Request Process

1. Fork the repo and create a feature branch from `main`.
2. Make your changes. Keep commits focused and descriptive.
3. Run `npm run build` in the `app/` directory to verify there are no build errors.
4. Open a PR against `main` with a clear description of what you changed and why.
5. Link any related issues in the PR description.

## Code Style

- TypeScript for all frontend code
- Tailwind CSS for styling (no separate CSS files)
- Python 3.11+ for collector code
- Use the existing dark theme color tokens (`#0a0a0f`, `#1f1f28`, `#22c55e`, etc.)

## Questions?

Open an issue or start a discussion. We are happy to help.
