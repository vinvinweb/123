# AGENTS.md

## Project
Global CV Channel Intelligence & Market Entry Copilot

## Product Goal
Build a production-ready web application for global cardiovascular distributor discovery, scoring, market-entry analysis, brand replacement opportunity detection, and GPT-assisted strategic search.

## Core Business Context
This platform is designed for Vivolight's overseas expansion needs in OCT and related cardiovascular product lines. It should support both:
1. Execution users (sales / BD / market expansion)
2. Operator users (founder / CEO / global commercial head / strategic operator)

## Core Rules
- Follow docs/PRD.md and docs/rules/ strictly.
- Do not invent product scope outside approved modules.
- Prefer maintainable code over clever shortcuts.
- All scoring logic must be explainable and traceable.
- All key claims shown in UI must support evidence links and confidence grading.
- Never remove evidence metadata from output objects.
- Keep business logic separate from UI components.
- Build MVP-first, not full enterprise complexity.

## Required MVP Modules
- Dashboard
- Country analysis
- Distributor discovery
- Distributor scoring
- Contact discovery
- GPT search console
- Report export
- Lightweight operator dashboard

## Required Core Concepts
- country scoring
- distributor scoring
- evidence grading (A/B/C/D)
- knockout criteria
- suggested action mapping
- replacement window flag
- operator mode vs execution mode

## Tech Stack
- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- OpenAI Responses API (prepared integration)
- Mock data first if API keys are unavailable

## Coding Standards
- Strict typing
- Zod validation for API input
- Modular services under /lib
- Reusable UI components under /components
- Clean separation between UI, API, and scoring logic
- Use loading, empty, and error states everywhere

## Data Integrity Rules
- Preserve raw evidence sources
- Preserve score breakdowns
- Mark weak evidence clearly
- Never promote low-confidence evidence to strong conclusions
- Evidence must include source name, source type, URL, summary, date, grade, and confidence

## UX Rules
- Conclusion first, evidence second
- Operator mode and execution mode must stay distinct
- GPT search bar must remain globally accessible
- Show score breakdown clearly
- Highlight risks and conflicts visibly

## Non-goals
- No auto-email sending
- No CRM replacement
- No DDQ generation
- No auto-learning score feedback loop
- No overbuilt permission system in MVP

## Delivery Priority
1. Working skeleton
2. Data models
3. Country analysis flow
4. Distributor discovery flow
5. Distributor scoring flow
6. Contact panel
7. GPT search page
8. Report export
9. Operator dashboard
