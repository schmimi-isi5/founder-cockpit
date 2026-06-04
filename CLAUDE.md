## Project Overview

- **Project Name**: founder-cockpit (Arbeitstitel)
- **Description**: KI-natives Steuerungs-Cockpit für Unternehmer mit Verkaufshorizont. Decision-Support-Layer über bestehender Tool-Landschaft (Ticket-System, E-Mail, CRM). Kein klassisches Projektmanagement-Tool, sondern Aufmerksamkeits- und Priorisierungsebene mit drei Zielhorizonten: Exit-Vorbereitung (langfristig), Margenwachstum (mittelfristig), Projektlieferung (kurzfristig).
- **Repository**: TBD
- **Team / Owner**: Michael (Founder)
- **MVP-Zweck**: Frontend-Prototyp mit Mock-Daten zur UX-, Funktions- und Konzept-Validierung — *keine* produktive KI-Integration in dieser Phase.

## Tech Stack

- **Language**: TypeScript (strict mode)
- **Framework**: Next.js 14+ (App Router, Server Components als Default)
- **UI**: Tailwind CSS + shadcn/ui
- **State Management**: React-eigene Mittel (useState, useReducer); kein externer Store in MVP-Phase
- **Charts/Viz**: Recharts; ggf. d3 für Spezialvisualisierungen (Portfolio Radar)
- **Icons**: lucide-react
- **Fonts**: Distinctive Display-Serif für Headlines (z.B. Fraunces oder Instrument Serif) + refined Sans-Serif für Body (z.B. Geist oder JetBrains Sans). KEINE Inter/Arial.
- **Database**: Keine in MVP-Phase. Mock-Daten als typisierte TypeScript-Objekte unter `src/data/`.
- **Infrastructure (später)**: EU-Hosting (Vercel EU oder Hetzner). LLM-Inferenz EU-konform (Anthropic via AWS Frankfurt oder Azure OpenAI EU).

## Project Structure

```
src/
  app/
    layout.tsx                  # Root-Layout mit Sidebar-Navigation
    page.tsx                    # Daily Cockpit (Startseite)
    portfolio/page.tsx          # Portfolio Radar
    prioritization/page.tsx     # Priorisierungs-Workbench
    ask/page.tsx                # Ask-Your-Business
    signals/page.tsx            # Signal Monitor
    decisions/page.tsx          # Decision Journal
    founder-index/page.tsx      # Founder-Independence-Index
    enterprise-value/page.tsx   # Enterprise Value Driver
    projects/[id]/page.tsx      # Projekt-Detail-View
    globals.css
  components/
    ui/                         # shadcn/ui-Primitive
    cockpit/                    # App-spezifische Bausteine (BriefingCard, PriorityList, …)
    charts/                     # RadarChart, TrajectoryChart, IndexGauge
    navigation/                 # Sidebar, TopBar, Breadcrumbs
  data/
    projects.ts
    tasks.ts
    decisions.ts
    signals.ts
    founder-index.ts
    enterprise-value.ts
    chat-history.ts
    daily-briefing.ts
  lib/
    types.ts                    # zentrale Typdefinitionen
    utils.ts                    # cn() etc.
    scoring.ts                  # Priorisierungs-Logik (Mock)
```

## Essential Commands

- **Install dependencies**: `npm install`
- **Run locally**: `npm run dev`
- **Lint**: `npm run lint`
- **Format**: `npm run format`
- **Type-Check**: `npm run typecheck` (Skript einrichten: `tsc --noEmit`)
- **Build**: `npm run build`
- **Start production build**: `npm run start`

## Project-Specific Conventions

### Sprache
- Die Anwendung ist **vollständig auf Deutsch**. Sämtliche User-facing Strings (Labels, Buttons, Headlines, Erklärtexte, Tooltips, Empty-States) auf Deutsch.
- Code, Variablennamen, Kommentare auf Englisch.
- Mock-Daten enthalten realistische deutsche B2B-Mittelstandsnamen, plausible €-Beträge, deutsche Adressen.

### UI/UX
- Premium-B2B-Ästhetik: editorial, ruhig, autoritativ. Inspiration: Bloomberg Terminal, Linear, Stripe Dashboards, Mercury Banking.
- Dunkles Theme als Default. Akzentfarbe warm (Amber/Bernstein oder gedämpftes Gold) statt der üblichen Tech-Blautöne.
- Großzügiger Weißraum, klare Typografie-Hierarchie. Eher Editorial-Briefing-Charakter als Kanban-Board.
- KI-Empfehlungen liefern **immer eine sichtbare Begründung** ("Warum diese Empfehlung?"). Niemals Black-Box-Output.
- Datenvisualisierungen sind reduziert und präzise — kein "Chart-Junk", keine 3D-Effekte, keine überflüssigen Gradients.

### Component Patterns
- Server Components als Default. `'use client'` nur wo State, Effects oder Browser-APIs zwingend nötig sind.
- shadcn/ui via `npx shadcn@latest add <component>` installieren, nicht manuell schreiben.
- App-spezifische Komponenten unter `components/cockpit/`, gegliedert nach Modul.
- Komponenten klein und fokussiert — wenn eine Komponente mehr als ~150 Zeilen hat, splitten.

### Daten- und Typmodell
- Zentrale Typdefinitionen in `src/lib/types.ts`. Domänenmodell (Project, Task, Decision, Signal, etc.) ist die Grundlage für spätere Backend-Anbindung — sauber modellieren.
- Mock-Daten in `src/data/` als typisierte exportierte Konstanten. Keine Magic Numbers, keine inline-Daten in Pages.
- Zeitstempel mit Helper-Funktionen relativ zu `new Date()` generieren, damit die Daten "frisch" wirken.

### Naming
- Komponenten: `PascalCase`, eine Komponente pro Datei (außer eng verwandte Subkomponenten).
- Hooks: `useCamelCase`, in `src/hooks/`.
- Booleans: prefixen mit `is`, `has`, `should`, `can`.
- Datenfiles: `kebab-case`.

## Naming Conventions

- Follow the language's defacto naming style — don't invent a custom one. Consistency with the ecosystem matters more than personal preference.
- Use descriptive names that reveal intent. A reader should understand purpose without jumping to the definition.
- Prefix booleans with `is`, `has`, `should`, `can` — it makes conditionals read like English.
- Avoid abbreviations unless universally understood (`id`, `url`, `api`). Saving a few characters isn't worth the cognitive cost.
- Constants should be visually distinct (e.g., `UPPER_SNAKE_CASE` in most languages) so they're immediately recognizable as fixed values.

## Coding Conventions

- Write clean, readable code. Optimize for the next developer's comprehension, not cleverness.
- Follow existing patterns in the codebase before introducing new ones — consistency beats "better" in isolation.
- Keep functions and methods focused on a single responsibility. If you need the word "and" to describe what it does, split it.
- Don't Repeat Yourself (DRY), but don't over-abstract either. Duplication is cheaper than the wrong abstraction — wait until you see the real pattern before extracting.
- Prefer explicit over implicit. Magic behavior is hard to debug and harder to onboard into.
- Delete dead code. Commented-out code is not a backup strategy — that's what version control is for.

## Git & Version Control

- Use Conventional Commits (`type(scope): description`) — it keeps history searchable and enables automated changelogs.
- Keep commits atomic: one logical change per commit. It makes reverts safe and reviews fast.
- Branch naming: `<type>/<ticket-id>-<short-description>` (e.g., `feat/PROJ-42-user-auth`). Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `perf`.
- Rebase feature branches onto the target branch before merging — linear history is easier to reason about.
- Never force-push to shared branches (`main`, `develop`, release branches).
- Commit lock files. Don't commit build artifacts.

## Pull Requests & Code Review

- Keep PRs small and focused — if a review takes more than 30 minutes, the PR is too big.
- Every PR needs a description: what changed, why, and how to verify.
- Link the relevant ticket or issue — context shouldn't live only in someone's head.
- All CI checks must pass before merge. No exceptions, no "I'll fix it in the next PR."
- At least one approval required. Reviewers check for correctness, clarity, and adherence to conventions.
- Review the logic and intent, not just the syntax. A passing test suite doesn't mean the approach is right.

## Testing Conventions

- New features require tests. Bug fixes require a regression test that would have caught the bug.
- Test behavior, not implementation — tests should survive refactors without rewriting.
- Use descriptive test names that read like specifications (e.g., "returns 404 when the resource does not exist").
- Keep tests independent — no shared mutable state between test cases. Each test sets up what it needs and cleans up after.
- Aim for meaningful coverage, not a vanity percentage. 80% coverage with thoughtful tests beats 100% with trivial ones.
- Mock at the boundary (external services, I/O), not in the middle of your own code.
- **MVP-Ausnahme:** In dieser MVP-Phase wird auf umfassende Test-Suites verzichtet. Nur kritische Utility-Funktionen (Scoring-Logik) sind getestet. Tests werden nach UX-Validierung nachgezogen.

## Error Handling

- Never swallow errors silently. An unlogged, unhandled error is a hidden bug.
- Use structured error types or codes for programmatic handling — don't rely on parsing error message strings.
- Include context in error messages: what was attempted, what went wrong, and what input caused it. "Something went wrong" helps no one.
- Distinguish between user-facing errors (friendly, actionable) and internal errors (detailed, for debugging).
- Fail fast on invalid state. The further bad data travels, the harder the bug is to trace.

## Logging Conventions

- Use structured logging (e.g., JSON format) with consistent fields: `timestamp`, `level`, `message`, and relevant context.
- Log levels have meaning — use them consistently: `error` (something is broken), `warn` (degraded but functional), `info` (key business events), `debug` (development only, never in production noise).
- Include correlation or request IDs so you can trace a single operation across services and logs.
- Never log sensitive data: passwords, tokens, PII, secrets. When in doubt, redact.
- Log at the right granularity — enough to diagnose issues, not so much that signal drowns in noise.

## Security Conventions

- Never commit secrets, tokens, API keys, or credentials. Use environment variables or a secrets manager.
- Validate and sanitize all external input — user input, API payloads, query parameters, file uploads. Trust nothing from outside the system boundary.
- Apply the principle of least privilege everywhere: service accounts, database users, API scopes, file permissions.
- Keep dependencies up to date and audit for known vulnerabilities regularly. An unpatched dependency is an open door.
- Encrypt sensitive data at rest and in transit. Use TLS. No exceptions.

## Environment & Configuration

- All configuration must be injectable via environment variables — no hardcoded URLs, ports, feature flags, or credentials.
- Provide a `.env.example` in every project with every required variable documented. A new developer should be able to `cp .env.example .env`, fill in the blanks, and run.
- Use `.env` files for local development only — never for staging or production.
- Separate configuration from code. If a value could change between environments, it's configuration.
- Fail fast on missing required configuration at startup — don't wait until the first request hits a `nil` config value.

## Documentation Conventions

- Code should be self-documenting through clear naming and structure. Comments explain *why*, not *what*.
- Public interfaces (functions, APIs, modules) need docstrings or doc comments — describe purpose, parameters, return values, and notable edge cases.
- Every project has a README: what it does, how to set it up, how to run it, how to deploy it.
- Document architectural decisions that aren't obvious — use ADRs (Architecture Decision Records) or a similar format for significant choices.
- Keep documentation next to the code it describes. Stale docs in a wiki nobody checks are worse than no docs.

## Dependency Management

- Pin dependency versions via lock files. Commit lock files to the repository.
- Evaluate before adding: does this dependency justify the long-term maintenance cost? Fewer dependencies mean fewer supply chain risks.
- Prefer well-maintained, widely adopted libraries. Check last commit date, issue activity, and bus factor before adopting.
- Separate production dependencies from development dependencies.
- Update dependencies regularly in small batches, not all at once in a panic after 6 months.
