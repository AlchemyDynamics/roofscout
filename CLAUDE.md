# RoofScout

## Project Overview
RoofScout is a drone roof inspection booking and delivery platform. Customers scan a QR code, book an inspection for $40, the pilot (Marco) confirms timing based on weather/availability, flies a DJI Air 2S drone, and an AI-generated PDF report is delivered via email.

## Tech Stack
- Next.js 16 (App Router, TypeScript)
- Tailwind CSS
- Prisma ORM + SQLite (dev) / PostgreSQL (prod)
- Stripe (payments)
- Resend (email)
- Twilio (SMS)
- OpenAI GPT-4o Vision (AI analysis)
- Node 20+

## Project Structure
```
src/
  app/                    # Next.js App Router pages & API routes
    api/                  # REST API endpoints
    book/                 # Customer booking flow
    dashboard/            # Pilot dashboard
    portal/[token]/       # Customer report portal
  components/             # React components
    booking/              # Booking flow steps
    dashboard/            # Dashboard components
    ui/                   # Shared UI primitives
  lib/                    # Utility libraries
  types/                  # TypeScript types
prisma/
  schema.prisma           # Database schema
uploads/                  # Local media storage (gitignored)
```

## Development Commands
- `npm run dev` — Start dev server
- `npx prisma migrate dev` — Apply schema changes
- `npx prisma studio` — Browse database
- `npx prisma generate` — Regenerate client after schema changes

## Order Status Pipeline
REQUESTED → CONFIRMED → REMINDER_SENT → IN_PROGRESS → PROCESSING → DELIVERED
Also: RESCHEDULED, CANCELLED

## Pilot Dashboard Auth
Simple password auth via PILOT_PASSWORD env var. Not full auth — single operator.

## Git Workflow
- Always commit and push to `main` after every meaningful change
- Commits in logical, manageable chunks — one feature/fix per commit
- Imperative mood commit messages ("Add booking flow", "Fix weather badge")
- Never leave uncommitted changes at end of session
