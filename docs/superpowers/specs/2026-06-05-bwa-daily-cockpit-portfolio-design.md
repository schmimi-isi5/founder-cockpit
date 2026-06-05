# BWA-Integration: Daily Cockpit + Portfolio Radar

**Datum:** 2026-06-05
**Status:** Approved
**Scope:** Zwei Seiten erhalten eine lesende BWA-Integration via `localStorage["bwa_snapshots"]`

---

## Ziel

Reale Finanzkennzahlen aus hochgeladenen BWA-Snapshots auf den zwei meistgenutzten Übersichtsseiten sichtbar machen — ohne die bestehende Struktur zu brechen oder Nutzer ohne BWA zu überfordern.

---

## Architektur

Beide Seiten werden von Server Components zu `'use client'` konvertiert (etabliertes Pattern aus Enterprise Value / Founder Index). Datenzugriff über:

- `getActiveSnapshot()` aus `@/lib/bwa-storage` — liefert neuesten Snapshot oder `null`
- `calcYoYGrowth(snapshot)` aus `@/lib/bwa-scoring` — YoY-Wachstum in %
- `getMonthsElapsed(snapshot.period)` aus `@/lib/bwa-scoring` — für annualisierte Werte

**Render-Regel:** Beide neuen Sektionen rendern nur bei `snapshot !== null`. Kein Empty-State, kein Upload-Prompt auf Übersichtsseiten.

---

## Feature 1: Daily Cockpit — "Finanzielle Lage"-Kachel

**Datei:** `src/app/page.tsx`

### Position
Zwischen KPI-Strip (4 Kacheln) und dem Haupt-Grid (Heute im Fokus / Projektübersicht / Signale).

### Inhalt
```
┌─────────────────────────────────────────────────────────────────┐
│ FINANZIELLE LAGE · BWA FEBRUAR 2026          → Finanzdaten      │
│  Umsatz MTD        EBIT-Marge YTD     YoY-Wachstum             │
│  36.443 €          14,2 %             ↑ +18 %                   │
└─────────────────────────────────────────────────────────────────┘
```

- Label + Periode links, Link `→ Finanzdaten` rechts
- 3 Werte: `umsatzMtd` (formatEuro), `ebitMarginPercent` (farbkodiert: ≥15% grün, ≥8% amber, sonst rot), `calcYoYGrowth` (farbkodiert: >0 grün, <0 rot)
- Amber-Border `border-amber-400/25`, Hintergrund `bg-amber-400/6` — konsistent mit anderen BWA-Bannern

### Änderungen an page.tsx
- `'use client'` oben einfügen
- `useState<BwaSnapshot | null>(null)` + `useEffect(() => setSnapshot(getActiveSnapshot()), [])`
- `formatPeriod` Helper (analog zu finanzdaten/page.tsx)
- Neue Kachel-Sektion zwischen KPI-Strip und `mt-8 grid grid-cols-3`

---

## Feature 2: Portfolio Radar — BWA-Zeile

**Datei:** `src/app/portfolio/page.tsx`

### Position
Zwischen KPI-Strip (`grid grid-cols-4`) und der Sektion-Überschrift "Aktive Projekte".

### Inhalt
```
┌─────────────────────────────────────────────────────────────────┐
│ BWA FEB 2026  │ Umsatz YTD  │ EBIT-Marge  │ YoY  │ Personal   │ → Finanzdaten
│               │ 156.719 €   │ 14,2 %      │ +18% │ 48.200 €   │
└─────────────────────────────────────────────────────────────────┘
```

- 4 Werte inline: `umsatzYtd`, `ebitMarginPercent`, `calcYoYGrowth`, `personalkostenYtd`
- Schmale Zeile (`py-2.5`), dezenter Amber-Border
- Bestehende KPI-Kacheln (Gesamtbudget, Ø Marge) bleiben unverändert — sie zeigen Projektaggregate, die BWA-Zeile zeigt Unternehmensebene

### Änderungen an portfolio/page.tsx
- `'use client'` oben einfügen
- `useState<BwaSnapshot | null>(null)` + `useEffect(() => setSnapshot(getActiveSnapshot()), [])`
- `formatPeriod` + `formatEuro` Helper (bereits vorhanden, inline kopieren)
- Neue BWA-Zeile zwischen KPI-Strip und `<div className="space-y-3">`

---

## Nicht im Scope

- Kein Upload-Prompt oder Empty-State auf diesen Seiten
- Keine Änderung der bestehenden KPI-Kacheln
- Keine historische Verlaufskurve
- Keine Drill-Down-Links zu einzelnen BWA-Perioden
