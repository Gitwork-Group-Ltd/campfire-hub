# Campfire Hub

Campfire's client hub: approvals, delivery and performance in one place, with
each client walled off from every other client.

Next.js 16 (App Router) on Supabase, hosted on Vercel. Inspired by Foundry, but
its own codebase.

## Start here

- **[ONBOARDING.md](./ONBOARDING.md)** — set up and run Hub locally.
- **[CLAUDE.md](./CLAUDE.md)** — how it is built and the rules that must not be
  broken. For people and AI assistants.
- **[DESIGN.md](./DESIGN.md)** — the brand's design constraints. Wins over
  anything else.

## Quick start

```bash
npm install
npm run db:start          # local Supabase (needs Docker)
cp .env.example .env.local # then fill in from: npx supabase status -o env
npm run db:reset          # load schema + local demo data
npm run dev               # http://localhost:3000
```

## Check before pushing

```bash
npm run verify            # typecheck, lint, tests, build, database tests
```

CI runs the same on every pull request.
