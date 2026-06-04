import type { Decision } from '@/lib/types'

function daysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

function daysFromNow(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d
}

export const decisions: Decision[] = [
  {
    id: 'dec-001',
    title: 'KI-Plattform: Anthropic vs. Azure OpenAI als primäre LLM-Infrastruktur',
    summary: 'Wahl der LLM-Infrastruktur für alle KI-Projekte mit EU-Compliance-Anforderungen.',
    context:
      'Drei aktive KI-Projekte erfordern eine konsolidierte Infrastrukturentscheidung. EU-Datenschutz und DSGVO-Konformität sind nicht verhandelbar. Kanzlei-Daten sind besonders sensibel.',
    options: [
      {
        id: 'opt-a',
        label: 'Anthropic Claude über AWS Frankfurt',
        pros: ['EU-Hosting', 'State-of-the-art Reasoning', 'Günstige Batchpreise', 'Beste Vertragsanalyse-Qualität'],
        cons: ['Abhängigkeit von US-Unternehmen', 'Weniger Konfigurierbarkeit als Self-Host'],
      },
      {
        id: 'opt-b',
        label: 'Azure OpenAI (EU-Rechenzentrum)',
        pros: ['Microsoft-Vertrauen bei Kunden', 'Bestehende Azure-Infrastruktur bei Weiss Pharma'],
        cons: ['GPT-4 schwächer bei deutschen Rechtstexten', 'Höhere Kosten per Token'],
      },
      {
        id: 'opt-c',
        label: 'Self-Hosted Llama 3 auf Hetzner',
        pros: ['Volle Datenkontrolle', 'Keine Cloud-Abhängigkeit'],
        cons: ['Erheblicher Infrastrukturaufwand', 'Qualitätsrückstand bei komplexen Aufgaben', 'Teuer im Betrieb'],
      },
    ],
    chosenOptionId: 'opt-a',
    rationale:
      'Anthropic über AWS Frankfurt bietet die beste Balance aus Qualität, EU-Compliance und Kosteneffizienz. Die Vertragsanalyse-Qualität ist für das Kanzlei-Projekt entscheidend.',
    expectedOutcome:
      'Einheitliche LLM-Infrastruktur über alle Projekte. Reduzierter Integrationsaufwand. Höhere Margen durch konsolidierte API-Kosten.',
    status: 'decided',
    horizon: 'exit',
    impact: 'high',
    createdAt: daysAgo(14),
    decidedAt: daysAgo(7),
    reviewDate: daysFromNow(90),
    tags: ['KI', 'Infrastruktur', 'Compliance'],
  },
  {
    id: 'dec-002',
    title: 'Schäfer Druck: Projektnachtrag oder Scope-Reduktion',
    summary: 'Reaktion auf Budgetüberschreitung von 18% beim Dashboard-Projekt.',
    context:
      'Das OEE-Dashboard-Projekt überschreitet das Budget aufgrund von ungeplanten Datenbankproblemen und erschwertem Maschinenzugang. Entscheidung ist zeitkritisch.',
    options: [
      {
        id: 'opt-a',
        label: 'Nachtrag über 15.000 € verhandeln',
        pros: ['Vollständige Leistung lieferbar', 'Keine Qualitätsabstriche'],
        cons: ['Kundenbeziehung unter Druck', 'Nachtrag könnte abgelehnt werden'],
      },
      {
        id: 'opt-b',
        label: 'Scope auf 2 von 3 Druckstraßen reduzieren',
        pros: ['Budget einhalten', 'Pünktliche Lieferung'],
        cons: ['Kundenerwartung nicht erfüllt', 'Nachrüstung in Phase 2 kompliziert'],
      },
    ],
    chosenOptionId: null,
    rationale: '',
    expectedOutcome: '',
    status: 'pending',
    horizon: 'delivery',
    impact: 'high',
    createdAt: daysAgo(3),
    reviewDate: daysFromNow(3),
    tags: ['Projektmanagement', 'Budget', 'Schäfer'],
  },
  {
    id: 'dec-003',
    title: 'Produktisierungsstrategie: KI-Dokumentenanalyse als Standardprodukt',
    summary: 'Entscheidung, ob die Kanzlei-Lösung zu einem skalierbaren Produkt weiterentwickelt wird.',
    context:
      'Das Bremer-Projekt zeigt hohes Skalierungspotenzial. Zwei weitere Kanzleien haben Interesse. Frage: Bleibt es kundenspezifisches Projekt oder wird es zum Produkt?',
    options: [
      {
        id: 'opt-a',
        label: 'Produkt-MVP mit wiederkehrenden Lizenzgebühren',
        pros: ['Recurring Revenue erhöht Unternehmenswert massiv', 'Skalierbar ohne lineare Kosten', 'Exit-Story'],
        cons: ['6–9 Monate Entwicklungszeit', 'Andere Projekte leiden unter Kapazitätsbindung'],
      },
      {
        id: 'opt-b',
        label: 'Weiterhin als Einzelprojekte verkaufen',
        pros: ['Sofortiger Umsatz', 'Kein Investitionsrisiko'],
        cons: ['Kein skalierbarer Wert', 'Verpasste Exit-Chance'],
      },
      {
        id: 'opt-c',
        label: 'Hybrid: White-Label an Softwarepartner lizenzieren',
        pros: ['Schnellster Weg zu Recurring Revenue', 'Kein eigenes Produkt-Marketing nötig'],
        cons: ['Abhängigkeit vom Partner', 'Geringere Margen'],
      },
    ],
    chosenOptionId: null,
    rationale: '',
    expectedOutcome: '',
    status: 'pending',
    horizon: 'exit',
    impact: 'high',
    createdAt: daysAgo(5),
    reviewDate: daysFromNow(14),
    tags: ['Strategie', 'Produktisierung', 'Exit'],
  },
  {
    id: 'dec-004',
    title: 'Teamausbau: Festanstellung vs. Freelancer-Pool',
    summary: 'Wachstumsstrategie für Personalkapazität angesichts steigender Projektlast.',
    context:
      'Auslastung überschreitet regelmäßig 100%. Zwei Festanstellungen wurden diskutiert. Auswirkung auf Exit-Bewertung (Team-Wert) ist zu bedenken.',
    options: [
      {
        id: 'opt-a',
        label: 'Senior Developer Festanstellung (80k€/Jahr)',
        pros: ['Verlässliche Kapazität', 'Wissensaufbau im Unternehmen', 'Bessere Exit-Story'],
        cons: ['Fixkosten erhöhen Break-Even', 'Einarbeitungszeit 3 Monate'],
      },
      {
        id: 'opt-b',
        label: 'Erweiterter Freelancer-Pool (5–6 Personen)',
        pros: ['Maximale Flexibilität', 'Keine Fixkosten'],
        cons: ['Wissensabfluss', 'Koordinationsaufwand', 'Schlechtere Exit-Bewertung'],
      },
    ],
    chosenOptionId: 'opt-b',
    rationale:
      'Angesichts des 18–24-monatigen Exit-Horizonts ist Flexibilität wichtiger als Strukturaufbau. Freelancer-Pool wird professionalisiert mit festen Partnerverträgen.',
    expectedOutcome:
      'Kapazität um 60% erhöht, Fixkosten-Basis bleibt schlank. Überprüfung in 12 Monaten.',
    actualOutcome: undefined,
    status: 'implemented',
    horizon: 'exit',
    impact: 'medium',
    createdAt: daysAgo(60),
    decidedAt: daysAgo(45),
    reviewDate: daysFromNow(270),
    tags: ['Team', 'Personal', 'Kapazität'],
  },
]
