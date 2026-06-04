# Founder Cockpit

KI-natives Steuerungs-Cockpit für Unternehmer mit Verkaufshorizont. Decision-Support-Layer mit drei Zielhorizonten: Exit-Vorbereitung (langfristig), Margenwachstum (mittelfristig), Projektlieferung (kurzfristig).

## Setup

```bash
npm install
```

## Entwicklung

```bash
npm run dev
```

Öffne [http://localhost:3000](http://localhost:3000).

## Weitere Befehle

```bash
npm run build       # Produktions-Build
npm run start       # Produktions-Server starten
npm run lint        # ESLint ausführen
npm run typecheck   # TypeScript prüfen (tsc --noEmit)
```

## Module

| Route | Modul | Beschreibung |
|-------|-------|--------------|
| `/` | Daily Cockpit | Tägliches Steuerungs-Briefing |
| `/portfolio` | Portfolio Radar | Strategische Gesamtübersicht |
| `/prioritization` | Priorisierungs-Workbench | KI-gestützte Priorisierung |
| `/ask` | Ask-Your-Business | Konversationeller Datenzugang |
| `/signals` | Signal Monitor | Frühwarnsystem für Abweichungen |
| `/decisions` | Decision Journal | Dokumentation strategischer Entscheidungen |
| `/founder-index` | Founder-Independence-Index | Operative Unabhängigkeit messen |
| `/enterprise-value` | Enterprise Value Drivers | Werttreiber-Analyse & Exit-Vorbereitung |
| `/projects/[id]` | Projekt-Detail | Detailansicht eines Projekts |

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components)
- **UI**: Tailwind CSS v4 + shadcn/ui
- **Fonts**: Fraunces (Display-Serif) + Geist (Sans-Serif)
- **Icons**: lucide-react
- **Language**: TypeScript strict mode
