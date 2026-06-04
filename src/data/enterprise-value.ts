import type { EnterpriseValueSnapshot } from '@/lib/types'

export const enterpriseValueSnapshot: EnterpriseValueSnapshot = {
  estimatedMultiple: 4.2,
  revenueBase: 657000,
  estimatedValue: 2759400,
  trend: 'up',
  trendDeltaPercent: 12,
  lastUpdated: new Date(),
  drivers: [
    {
      id: 'drv-001',
      category: 'revenue',
      label: 'Umsatzwachstum & Qualität',
      currentScore: 62,
      weight: 0.25,
      trend: 'up',
      trendDelta: 5,
      description:
        'Umsatzwachstum YoY, Recurring-Revenue-Anteil, Kundenmix-Diversifikation.',
      actions: [
        'Recurring-Revenue-Anteil von 8% auf 25% steigern (Produkt-MVP)',
        'Zweiten Enterprise-Kunden über 100k€ akquirieren',
      ],
      exitImpact: 'high',
    },
    {
      id: 'drv-002',
      category: 'profitability',
      label: 'Margen & EBITDA-Qualität',
      currentScore: 71,
      weight: 0.22,
      trend: 'stable',
      trendDelta: 1,
      description:
        'EBITDA-Marge, Kostenstruktur, Skalierbarkeit der Profitabilität.',
      actions: [
        'Schäfer Druck: Verlustprojekt begrenzen (max. -5% Gesamtmarge)',
        'Standardisierungsgrad erhöhen: weniger projektspezifische Arbeit',
      ],
      exitImpact: 'high',
    },
    {
      id: 'drv-003',
      category: 'scalability',
      label: 'Skalierbarkeit des Geschäftsmodells',
      currentScore: 38,
      weight: 0.20,
      trend: 'up',
      trendDelta: 12,
      description:
        'Wie gut lässt sich das Unternehmen wachsen ohne proportionale Kostensteigerung?',
      actions: [
        'KI-Dokumentenanalyse als Produkt: +0.5x Multiple bei Erfolg',
        'Standardisierte Projektmethodik entwickeln und dokumentieren',
      ],
      exitImpact: 'high',
    },
    {
      id: 'drv-004',
      category: 'risk',
      label: 'Risikokonzentration',
      currentScore: 44,
      weight: 0.15,
      trend: 'stable',
      trendDelta: -2,
      description:
        'Abhängigkeit von Schlüsselkunden, Schlüsselpersonen und externen Faktoren.',
      actions: [
        'Weiss Pharma auf Rahmenvertrag umstellen (Klumpenrisiko)',
        'Wissenstransfer auf zweite Führungsebene dokumentieren',
      ],
      exitImpact: 'medium',
    },
    {
      id: 'drv-005',
      category: 'team',
      label: 'Team & Führungsstruktur',
      currentScore: 55,
      weight: 0.10,
      trend: 'down',
      trendDelta: -5,
      description:
        'Management-Tiefe, Schlüsselpersonen-Abhängigkeit, Teamstabilität.',
      actions: [
        'Projektleitungsrolle definieren und besetzen',
        'Teamgröße dokumentieren mit Kompetenzmatrix',
      ],
      exitImpact: 'medium',
    },
    {
      id: 'drv-006',
      category: 'market',
      label: 'Marktposition & Wachstumspotenzial',
      currentScore: 68,
      weight: 0.08,
      trend: 'up',
      trendDelta: 8,
      description:
        'Wettbewerbsposition, Markttrends, Alleinstellungsmerkmal in Ziel-Nischen.',
      actions: [
        'KI-Kompetenz als Differenzierungsmerkmal aktiv kommunizieren',
        'Zwei Referenzfallstudien für Legal-Tech-Nische erstellen',
      ],
      exitImpact: 'medium',
    },
  ],
}
