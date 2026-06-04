import type { ChatConversation } from '@/lib/types'

function minutesAgo(minutes: number): Date {
  const d = new Date()
  d.setMinutes(d.getMinutes() - minutes)
  return d
}

function daysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

export const chatConversations: ChatConversation[] = [
  {
    id: 'conv-001',
    title: 'Schäfer Druck Budgetüberschreitung',
    createdAt: minutesAgo(180),
    messages: [
      {
        id: 'msg-001',
        role: 'user',
        content:
          'Was soll ich beim Schäfer-Druck-Projekt machen? Budget ist über 18% überschritten und Go-Live ist in 10 Tagen.',
        timestamp: minutesAgo(180),
      },
      {
        id: 'msg-002',
        role: 'assistant',
        content:
          'Basierend auf Ihren Projektdaten sehe ich zwei realistische Optionen:\n\n**Option 1: Nachtrag verhandeln (empfohlen)**\nDie Überschreitung entstand durch ungeplante Datenbankprobleme und erschwerter Maschinenzugang — beides liegt nicht in Ihrer Sphäre. Ein Nachtrag über ca. 15.000 € ist argumentativ gut begründbar.\n\n**Option 2: Scope auf 2 Druckstraßen reduzieren**\nDritte Straße in Phase 2 verschieben. Risiko: Kundenerwartung wurde auf 3 gesetzt.\n\n**Meine Empfehlung:** Gespräch noch heute, da jeder weitere Tag die Verhandlungsposition schwächt. Nutzen Sie die Dokumentation der Mehraufwände als Grundlage.',
        timestamp: minutesAgo(179),
        sources: ['Projekt: Schäfer Druck', 'Offene Entscheidung: Nachtrag vs. Scope'],
        reasoning:
          'Die Kostenstruktur zeigt, dass externe Ursachen dominieren. Das stärkt die Nachtrag-Position erheblich.',
      },
      {
        id: 'msg-003',
        role: 'user',
        content: 'Wie hoch ist das Risiko, dass der Kunde den Nachtrag ablehnt?',
        timestamp: minutesAgo(175),
      },
      {
        id: 'msg-004',
        role: 'assistant',
        content:
          'Ich habe keine historischen Daten über Nachtragsverhandlungen mit Schäfer Druck. Aber aus dem Projektverlauf sehe ich:\n\n- Kundenbeziehung: 1. Projekt, also kein Track Record\n- Projektleitung Herr Kaiser gilt als pragmatisch (laut Ihren Notizen)\n- Mehraufwand ist gut dokumentierbar\n\n**Einschätzung:** Moderates Risiko. Ich würde den Nachtrag mit offener Kommunikation angehen: Problem früh nennen, Ursachen erklären, gemeinsame Lösung suchen — nicht als Forderung präsentieren.',
        timestamp: minutesAgo(174),
        sources: ['Projekt: Schäfer Druck'],
      },
    ],
  },
  {
    id: 'conv-002',
    title: 'Exit-Strategie: KI-Produkt vs. Projektgeschäft',
    createdAt: daysAgo(3),
    messages: [
      {
        id: 'msg-005',
        role: 'user',
        content:
          'Soll ich die KI-Dokumentenanalyse zu einem Produkt machen oder weiter als Projektgeschäft betreiben?',
        timestamp: daysAgo(3),
      },
      {
        id: 'msg-006',
        role: 'assistant',
        content:
          'Das ist die wichtigste strategische Entscheidung für Ihren Exit-Horizont. Meine Analyse:\n\n**Für Produktisierung:**\n- Aktueller Unternehmenswert-Multiple: 4,2x (projektbasiert)\n- Bei 25% Recurring Revenue: realistisch 5,5–6,5x Multiple\n- Das entspricht einem Wertzuwachs von ~1,5 Mio. €\n- Zwei Kanzleien haben bereits Interesse signalisiert\n\n**Gegen sofortige Produktisierung:**\n- 6–9 Monate Entwicklung binden Kapazitäten\n- Weiss Pharma und Bauer Metallbau könnten leiden\n- Produktisierung erfordert andere Kompetenzen als Projektgeschäft\n\n**Empfehlung:** Hybrid-Weg. Nächste 2 Kanzleien als "structured repeatable projects" annehmen — deutlich standardisierter als Bremer. Dann entscheiden ob echtes Produkt sinnvoll.',
        timestamp: daysAgo(3),
        sources: [
          'Enterprise Value Drivers',
          'Offene Entscheidung: Produktisierungsstrategie',
          'Signal: Kanzlei-Anfragen',
        ],
        reasoning:
          'Der Multiple-Effekt bei Recurring Revenue ist bei dieser Unternehmensgröße besonders stark. Aber das Timing relativ zu laufenden Projekten ist kritisch.',
      },
    ],
  },
]
