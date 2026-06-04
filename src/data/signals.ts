import type { Signal } from '@/lib/types'

function hoursAgo(hours: number): Date {
  const d = new Date()
  d.setHours(d.getHours() - hours)
  return d
}

function daysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

export const signals: Signal[] = [
  {
    id: 'sig-001',
    title: 'Schäfer Druck: Projektmarge unter Break-Even',
    description:
      'Aktuelle Ist-Kosten bei 47.200 € bei einem Budget von 58.000 €. Verbleibender Projektumfang erfordert schätzungsweise weitere 22.000 €. Projekt läuft 18% über Budget.',
    severity: 'critical',
    horizon: 'delivery',
    source: 'Projektkostenanalyse',
    projectId: 'proj-004',
    isRead: false,
    isActioned: false,
    detectedAt: hoursAgo(3),
    recommendation: 'Sofortgespräch mit Schäfer Druck zur Scopekorrektur oder Nachtragsvereinbarung.',
    recommendationReason:
      'Bei unverändertem Scope wird das Projekt mit ca. -11.200 € abgeschlossen. Frühzeitige Transparenz beim Kunden schafft Vertrauen und ermöglicht gemeinsame Lösungsfindung.',
  },
  {
    id: 'sig-002',
    title: 'Bauer Metallbau: 3 offene Klärungspunkte blockieren Sprint 4',
    description:
      'DATEV-Schnittstelle, Lagerplatzbewertung und Benutzerrollen haben seit 12 Tagen keine Kundenrückmeldung erhalten. Sprint 4 kann nicht beginnen.',
    severity: 'warning',
    horizon: 'delivery',
    source: 'Projektmanagement',
    projectId: 'proj-001',
    isRead: false,
    isActioned: false,
    detectedAt: hoursAgo(8),
    recommendation: 'Formale Blockade-Benachrichtigung an Geschäftsführer Bauer senden.',
    recommendationReason:
      'Bei weiterer Verzögerung verschiebt sich das Go-Live-Datum. Schriftliche Eskalation sichert die vertragliche Position ab.',
  },
  {
    id: 'sig-003',
    title: 'Hartmann Logistik: Phase 2 wird früher fertig als geplant',
    description:
      'Aktueller Entwicklungsfortschritt 78% bei verbleibendem Zeitpuffer von 30 Tagen. Frühzeitiger Abschluss und Möglichkeit für Phase-3-Beauftragung zeichnen sich ab.',
    severity: 'positive',
    horizon: 'margin',
    source: 'Projektfortschritt',
    projectId: 'proj-002',
    isRead: true,
    isActioned: false,
    detectedAt: hoursAgo(24),
    recommendation: 'Phase-3-Angebot für erweiterte Analytics-Funktionen vorbereiten.',
    recommendationReason:
      'Kunde ist zufrieden, Budget ist vorhanden, Momentum ist optimal. Jetzt ist der beste Zeitpunkt für eine Folgebeauftragung.',
  },
  {
    id: 'sig-004',
    title: 'KI-Dokumentenanalyse: Zwei weitere Kanzleien haben Interesse signalisiert',
    description:
      'Über Empfehlung von Bremer & Partner haben sich Vogel Rechtsanwälte (München) und Kanzlei Dreyer (Hamburg) gemeldet. Potenzialvolumen ca. 140.000 €.',
    severity: 'positive',
    horizon: 'exit',
    source: 'Vertrieb/Netzwerk',
    projectId: 'proj-003',
    isRead: false,
    isActioned: false,
    detectedAt: daysAgo(1),
    recommendation: 'Demo-Termin binnen 5 Werktagen vereinbaren, solange Momentum anhält.',
    recommendationReason:
      'Dieses Projekt ist Ihr stärkstes Exit-Asset. Jede weitere Referenz erhöht den Unternehmenswert überproportional.',
  },
  {
    id: 'sig-005',
    title: 'Weiss Pharma: QM-Leiterin bis 20.06. im Urlaub',
    description:
      'GxP-Validierungsplan ist von Dr. Hoffmann zu genehmigen. Sie ist bis 20. Juni nicht erreichbar. Kritischer Pfad verzögert sich um 2,5 Wochen.',
    severity: 'warning',
    horizon: 'exit',
    source: 'Projektabstimmung',
    projectId: 'proj-006',
    isRead: true,
    isActioned: true,
    detectedAt: daysAgo(2),
    recommendation: 'Vertreter-Regelung klären oder Zeitplan neu kalibrieren.',
    recommendationReason:
      'Ohne frühzeitige Anpassung rückt das Go-Live in Q3, was Quartals-Abrechnungsziele gefährdet.',
  },
  {
    id: 'sig-006',
    title: 'Auslastung August kritisch: 3 Projekte enden, kein Folgeauftrag',
    description:
      'Hartmann (Ende Juli), Schäfer (Ende Juni) und Köhler (abgeschlossen) hinterlassen im August eine Kapazitätslücke von ca. 65%. Umsatzrisiko: ~58.000 €.',
    severity: 'warning',
    horizon: 'margin',
    source: 'Kapazitätsplanung',
    isRead: false,
    isActioned: false,
    detectedAt: daysAgo(1),
    recommendation: 'Vertriebsoffensive starten: bestehende Kunden auf Folgeprojekte ansprechen.',
    recommendationReason:
      'Bestehende Kunden haben 4× höhere Konversionsrate als Neukunden. Fokus auf Bauer, Hartmann und Weiss.',
  },
]
