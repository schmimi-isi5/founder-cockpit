# Design Spec — BWA-Integration: Echte Finanzdaten im Cockpit

**Date:** 2026-06-05
**Status:** Approved
**Scope:** PDF-Upload von Betriebswirtschaftlichen Auswertungen (BWA) mit LLM-Extraktion, localStorage-Persistenz und Integration in Enterprise Value Drivers + Founder Independence Index.

---

## 1. Kontext

Der Founder Cockpit verwendet heute durchgehend Mock-Scores. Die kritischsten Module für Exit-Planung — Enterprise Value Drivers und Founder Independence Index — sollen auf echten Finanzkennzahlen basieren. Datenquelle ist die monatliche BWA, die Steuerberater aus DATEV, Lexware oder Agenda exportieren.

**MVP-Einschränkung:** Kein Backend. Alle Daten liegen in `localStorage`. Die LLM-Extraktion erfolgt über eine Next.js Server Route, die die Anthropic API aufruft.

---

## 2. Datenmodell

### Neuer Typ: `BwaSnapshot`

Ergänzung in `src/lib/types.ts`:

```typescript
export interface BwaSnapshot {
  id: string                        // crypto.randomUUID()
  period: string                    // "2026-03" (YYYY-MM)
  uploadedAt: string                // ISO 8601 timestamp
  filename: string                  // Originalname der PDF

  // ── LLM-extrahiert (im Review editierbar) ──────────────────
  umsatzMtd: number                 // Umsatz / Gesamtleistung dieser Periode
  umsatzYtd: number                 // Kumulierter Umsatz seit 01.01.
  umsatzVorjahrYtd: number          // Vorjahr-YTD für YoY-Berechnung
  ebitYtd: number                   // EBIT kumuliert
  ebitMarginPercent: number         // EBIT / Umsatz × 100 (berechnet)
  personalkostenYtd: number         // Personalkosten kumuliert
  materialkostenYtd: number         // Wareneinsatz / Materialkosten kumuliert

  // ── Manuell eingetragen im Review-Schritt ──────────────────
  recurringRevenuePercent: number   // % des Umsatzes recurring (0–100)
  topCustomerRevenuePercent: number // Größter Kunde als % Gesamtumsatz (0–100)
}
```

### localStorage-Schema

```
Key: "bwa_snapshots"
Value: JSON.stringify(BwaSnapshot[])  // sortiert nach period absteigend
```

Neuester Snapshot (Index 0) ist der aktive Datensatz für Score-Berechnung.

---

## 3. Score-Berechnung (`src/lib/bwa-scoring.ts`)

Alle Funktionen sind rein (keine Side Effects), exportiert für Tests.

### Enterprise Value Drivers

**`calcRevenueScore(snapshot: BwaSnapshot): number`**
Basiert auf YoY-Umsatzwachstum: `(umsatzYtd - umsatzVorjahrYtd) / umsatzVorjahrYtd × 100`

| YoY-Wachstum | Score |
|---|---|
| ≥ 20 % | 85 |
| 10–20 % | 70 |
| 5–10 % | 55 |
| 0–5 % | 42 |
| < 0 % | 25 |

**`calcProfitabilityScore(snapshot: BwaSnapshot): number`**
Basiert auf `ebitMarginPercent`:

| EBIT-Marge | Score |
|---|---|
| ≥ 20 % | 90 |
| 15–20 % | 75 |
| 10–15 % | 60 |
| 5–10 % | 45 |
| < 5 % | 25 |

**`calcRevenueBase(snapshot: BwaSnapshot, monthsElapsed: number): number`**
`umsatzYtd / monthsElapsed × 12` — annualisierter Jahresumsatz.

`estimatedValue` = `revenueBase × estimatedMultiple` (Multiple = gewichteter Gesamt-Score der Treiber, unverändert berechnet).

### Founder Independence Index — dim-revenue

**`calcTopCustomerScore(topCustomerRevenuePercent: number): number`**

| Größter Kunde | Score |
|---|---|
| < 30 % | 80 |
| 30–40 % | 55 |
| > 40 % | 30 |

**`calcRecurringScore(recurringRevenuePercent: number): number`**

| Recurring-Anteil | Score |
|---|---|
| 0 % | 10 |
| 1–10 % | 25 |
| 10–25 % | 45 |
| 25–50 % | 65 |
| ≥ 50 % | 90 |

**`calcRevenuePerHeadScore(snapshot: BwaSnapshot, teamSize: number, monthsElapsed: number): number`**
`(umsatzYtd / monthsElapsed × 12) / teamSize` → gemappt auf 0–100.
Richtwert für B2B-Dienstleister: 120k € pro Kopf = Score 60.

| € pro Kopf ann. | Score |
|---|---|
| < 80k | 30 |
| 80–120k | 50 |
| 120–180k | 70 |
| 180–250k | 85 |
| > 250k | 95 |

`teamSize` = `Math.max(...projects.map(p => p.teamSize))` — das größte Projektteam als Näherungswert für die Gesamtbelegschaft (Mehrfachzählung bei parallelen Projekten vermieden).

---

## 4. Neue Seite: `/finanzdaten`

**Datei:** `src/app/finanzdaten/page.tsx` (`'use client'`)

### Layout

```
Header: "Finanzdaten" (Instrument Serif) + Beschreibung
Banner: [Anzahl] BWA-Uploads · [Aktiver Zeitraum]
Button: "+ BWA hochladen" → navigiert zu /finanzdaten/neu

Tabelle aller Snapshots (neueste zuerst):
  Spalten: Periode | Umsatz MTD | EBIT-Marge | YoY-Wachstum | [Details-Link]
  Erste Zeile: "aktiv" Badge (amber)
  Ältere Zeilen: opacity-60

Info-Banner: "Enterprise Value und Founder Index basieren auf [aktiver Periode]"
```

### Leerzustand (kein Snapshot vorhanden)

```
Illustrativer Hinweis: "Noch keine BWA hochgeladen"
Erklärung: was eine BWA ist und woher sie kommt
Großer Upload-Button
```

### Sidebar-Eintrag

In `src/components/navigation/Sidebar.tsx`: Neuer Eintrag nach „Enterprise Value Driver" in der Nav-Liste.

```tsx
{ href: '/finanzdaten', label: 'Finanzdaten', icon: BarChart2 }
```

`BarChart2` aus `lucide-react`.

Auch in `CommandPalette.tsx` unter `NAV_ITEMS` ergänzen.

---

## 5. Upload-Flow: `/finanzdaten/neu`

**Datei:** `src/app/finanzdaten/neu/page.tsx` (`'use client'`)

Drei-Schritt-Flow mit Step-Indicator-Bar oben. Zurück-Link zur Liste.

### Schritt 1 — Datei wählen

- Drag-and-Drop-Bereich + File-Input (PDF only, max 10 MB)
- Bei Dateiauswahl: sofort weiter zu Schritt 2

### Schritt 2 — KI analysiert

- Datei wird per `fetch('/api/bwa/extract', { method: 'POST', body: formData })` gesendet
- Loading-State: animierter Spinner + Text „KI liest BWA — dauert ca. 10 Sekunden"
- Bei Erfolg: weiter zu Schritt 3 mit den extrahierten Werten
- Bei Fehler: Fehlermeldung + Retry-Button

### Schritt 3 — Prüfen & Bestätigen

Formular mit zwei Gruppen:

**Gruppe A — LLM-extrahiert (editierbar)**
- Periode (Monat/Jahr — select oder text)
- Umsatz dieser Periode (MTD)
- Umsatz kumuliert YTD
- Umsatz Vorjahr YTD
- EBIT YTD
- Personalkosten YTD
- Materialkosten YTD

**Gruppe B — Manuell einzutragen** (amber markiert)
- Recurring Revenue Anteil (%)
- Größter Kundenumsatz (% des Gesamtumsatzes)

Hinweis: „Diese zwei Werte stehen nicht in der BWA und müssen eingetragen werden."

**Button „Bestätigen & speichern"**
- Validierung: alle Felder ausgefüllt, Zahlen > 0
- Bei Erfolg: Snapshot in localStorage speichern, navigieren zu `/finanzdaten`
- Toast: „BWA [Periode] gespeichert"

---

## 6. API Route: `/api/bwa/extract`

**Datei:** `src/app/api/bwa/extract/route.ts`

```
POST /api/bwa/extract
Content-Type: multipart/form-data
Body: file (PDF, Blob)

Response 200:
{
  period: "2026-03",
  umsatzMtd: 57250,
  umsatzYtd: 156800,
  umsatzVorjahrYtd: 137500,
  ebitYtd: 28200,
  ebitMarginPercent: 18.0,
  personalkostenYtd: 68000,
  materialkostenYtd: 12400
}

Response 400: { error: "Keine gültige PDF-Datei" }
Response 500: { error: "Extraktion fehlgeschlagen", detail: "..." }
```

### LLM-Extraktion

1. PDF-Buffer als Base64 kodieren
2. Anthropic API aufrufen (`claude-haiku-4-5-20251001` — günstig, schnell für strukturierte Extraktion)
3. System-Prompt: strukturierte JSON-Extraktion
4. User-Message: PDF als `document`-Block + Extraktions-Anweisung

**Extraktions-Prompt (System):**
```
Du bist ein Assistent der Betriebswirtschaftliche Auswertungen (BWA) liest.
Extrahiere die folgenden Kennzahlen als JSON. Alle Beträge in Euro (Zahl ohne Tausender-Punkte).
Wenn ein Wert nicht auffindbar ist, setze 0.
Gib NUR das JSON-Objekt zurück, keinen anderen Text.
```

**User-Message:**
```
Extrahiere aus dieser BWA:
- period: Berichtszeitraum als "YYYY-MM"
- umsatzMtd: Umsatz / Gesamtleistung dieser Periode
- umsatzYtd: Umsatz kumuliert seit Jahresbeginn
- umsatzVorjahrYtd: Vorjahr-Umsatz kumuliert (gleicher Zeitraum)
- ebitYtd: EBIT kumuliert
- ebitMarginPercent: EBIT-Marge in Prozent
- personalkostenYtd: Personalkosten kumuliert
- materialkostenYtd: Wareneinsatz / Materialkosten kumuliert
```

### Umgebungsvariable

`ANTHROPIC_API_KEY` in `.env.local` (nie committen — steht in `.gitignore` via `.env*`).

---

## 7. Integration: Enterprise Value Drivers

**Datei:** `src/app/enterprise-value/page.tsx` — wird `'use client'`

### Datenladen

```typescript
const [snapshot, setSnapshot] = useState<BwaSnapshot | null>(null)

useEffect(() => {
  const raw = localStorage.getItem('bwa_snapshots')
  if (raw) {
    const snapshots: BwaSnapshot[] = JSON.parse(raw)
    if (snapshots.length > 0) setSnapshot(snapshots[0])
  }
}, [])
```

### Berechnung

Wenn `snapshot` vorhanden:
- `drivers` Array: `revenue.currentScore` = `calcRevenueScore(snapshot)`, `profitability.currentScore` = `calcProfitabilityScore(snapshot)`
- `revenueBase` = `calcRevenueBase(snapshot, monthsElapsed)`
- `estimatedValue` = `revenueBase × estimatedMultiple`
- Alle anderen Treiber: unverändert aus `enterpriseValueSnapshot` (Mock)

`monthsElapsed` = Monat aus `snapshot.period` (z.B. "2026-03" → 3).

### BWA-Badge

Treiber mit BWA-Daten zeigen ein kleines Badge:
```tsx
<span className="text-[10px] text-amber-500 border border-amber-400/30 px-1 py-0.5 rounded">
  BWA
</span>
```

Treiber ohne BWA-Daten zeigen:
```tsx
<span className="text-[10px] text-muted-foreground/40 border border-border/30 px-1 py-0.5 rounded">
  Schätzwert
</span>
```

### Daten-Banner (oben auf der Seite)

```tsx
{snapshot ? (
  <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-amber-400/6 border border-amber-400/20 text-sm">
    <span>Basierend auf <strong>BWA {formatPeriod(snapshot.period)}</strong> · Hochgeladen {formatDate(snapshot.uploadedAt)}</span>
    <Link href="/finanzdaten" className="text-amber-500 font-medium text-xs">Aktualisieren →</Link>
  </div>
) : (
  <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-muted/30 border border-border/30 text-sm">
    <span className="text-muted-foreground/70">Scores basieren auf Schätzwerten — keine BWA hinterlegt</span>
    <Link href="/finanzdaten/neu" className="text-amber-500 font-medium text-xs">BWA hochladen →</Link>
  </div>
)}
```

---

## 8. Integration: Founder Independence Index

**Datei:** `src/app/founder-index/page.tsx` — wird `'use client'`

Gleiche `useEffect`-Ladelogik wie Enterprise Value.

### Berechnung dim-revenue subItems (wenn snapshot vorhanden)

```typescript
const dimensions = founderIndexSnapshot.dimensions.map(dim => {
  if (dim.id !== 'dim-revenue' || !snapshot) return dim
  const monthsElapsed = parseInt(snapshot.period.split('-')[1])
  const teamSize = Math.max(...projects.map(p => p.teamSize))  // größtes Projektteam als Näherung für Gesamtbelegschaft
  return {
    ...dim,
    subItems: [
      {
        label: 'Größter Kunde < 30% Umsatz',
        score: calcTopCustomerScore(snapshot.topCustomerRevenuePercent),
        status: snapshot.topCustomerRevenuePercent < 30 ? 'good' : snapshot.topCustomerRevenuePercent < 40 ? 'needs-attention' : 'critical',
        fromBwa: true,
      },
      {
        label: 'Recurring Revenue Anteil',
        score: calcRecurringScore(snapshot.recurringRevenuePercent),
        status: snapshot.recurringRevenuePercent >= 25 ? 'good' : snapshot.recurringRevenuePercent >= 10 ? 'needs-attention' : 'critical',
        fromBwa: true,
      },
      { ...dim.subItems[2] },  // "Anzahl aktiver Kunden > 5" — bleibt Schätzwert
      {
        label: 'Umsatz pro Mitarbeiter',
        score: calcRevenuePerHeadScore(snapshot, teamSize, monthsElapsed),
        status: 'good',
        fromBwa: true,
      },
    ],
  }
})
```

`fromBwa: true` erfordert Erweiterung von `FounderIndexSubItem` um optionales `fromBwa?: boolean`.

Der `dim-revenue` Gesamt-Score wird neu berechnet als Durchschnitt der SubItem-Scores.

---

## 9. Out of Scope

- DATEV CSV-Import (Phase 3)
- Automatisches Abrufen der BWA (kein Backend in MVP)
- Integration in Priorisierungs-Workbench (Phase 3)
- Mobile Upload-Flow
- Multi-User / geteilte Finanzdaten
- Historischer Chart-Verlauf der Scores (nur Tabelle in MVP)

---

## 10. Datei-Impact-Zusammenfassung

| Datei | Aktion |
|---|---|
| `src/lib/types.ts` | Erweitern: `BwaSnapshot`, `fromBwa` in `FounderIndexSubItem` |
| `src/lib/bwa-storage.ts` | Neu: `loadSnapshots()`, `saveSnapshot()`, `deleteSnapshot()` |
| `src/lib/bwa-scoring.ts` | Neu: alle Score-Berechnungsfunktionen |
| `src/app/finanzdaten/page.tsx` | Neu: BWA-Verlaufsliste |
| `src/app/finanzdaten/neu/page.tsx` | Neu: 3-Schritt-Upload-Flow |
| `src/app/api/bwa/extract/route.ts` | Neu: PDF → Anthropic → JSON |
| `src/app/enterprise-value/page.tsx` | Ändern: `'use client'`, BWA-Daten, Banner, Badges |
| `src/app/founder-index/page.tsx` | Ändern: `'use client'`, dim-revenue aus BWA |
| `src/components/navigation/Sidebar.tsx` | Ändern: Finanzdaten Nav-Eintrag |
| `src/components/cockpit/CommandPalette.tsx` | Ändern: Finanzdaten in NAV_ITEMS |
| `.env.local` | Neu (nicht committen): `ANTHROPIC_API_KEY=sk-ant-...` |
