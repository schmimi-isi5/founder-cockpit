import type { FounderIndexSnapshot } from '@/lib/types'

export const founderIndexSnapshot: FounderIndexSnapshot = {
  date: new Date(),
  overallScore: 67,
  dimensions: [
    {
      id: 'dim-revenue',
      label: 'Umsatzunabhängigkeit',
      score: 58,
      trend: 'up',
      trendDelta: 4,
      description:
        'Wie unabhängig ist der Umsatz von einzelnen Kunden und dem direkten Zeiteinsatz des Gründers?',
      subItems: [
        { label: 'Größter Kunde < 30% Umsatz', score: 45, status: 'needs-attention' },
        { label: 'Recurring Revenue Anteil', score: 22, status: 'critical' },
        { label: 'Anzahl aktiver Kunden > 5', score: 85, status: 'good' },
        { label: 'Umsatz pro Mitarbeiter', score: 78, status: 'good' },
      ],
    },
    {
      id: 'dim-processes',
      label: 'Prozessreife',
      score: 72,
      trend: 'stable',
      trendDelta: 1,
      description:
        'Sind Kernprozesse dokumentiert, delegierbar und laufen ohne ständige Gründerbeteiligung?',
      subItems: [
        { label: 'Projektübergabe möglich', score: 65, status: 'needs-attention' },
        { label: 'Dokumentationsqualität', score: 80, status: 'good' },
        { label: 'Standardisierte Angebotserstellung', score: 88, status: 'good' },
        { label: 'Onboarding ohne Gründer', score: 55, status: 'needs-attention' },
      ],
    },
    {
      id: 'dim-team',
      label: 'Teamstabilität',
      score: 61,
      trend: 'down',
      trendDelta: -5,
      description:
        'Kann das Team Projekte liefern und Kunden betreuen ohne kritische Abhängigkeit vom Gründer?',
      subItems: [
        { label: 'Kernteam-Bindung', score: 70, status: 'good' },
        { label: 'Wissensverteilung', score: 48, status: 'needs-attention' },
        { label: 'Führungsebene unter Gründer', score: 35, status: 'critical' },
        { label: 'Freelancer-Verlässlichkeit', score: 82, status: 'good' },
      ],
    },
    {
      id: 'dim-systems',
      label: 'Systemabhängigkeit',
      score: 79,
      trend: 'up',
      trendDelta: 8,
      description:
        'Wie gut sind IT-Systeme, Tools und Infrastruktur für einen reibungslosen Übergang aufgestellt?',
      subItems: [
        { label: 'Dokumentiertes Tech-Stack', score: 90, status: 'good' },
        { label: 'Externe Systeme integriert', score: 75, status: 'good' },
        { label: 'Datensicherheit & Backup', score: 82, status: 'good' },
        { label: 'Skalierbarkeit der Infrastruktur', score: 68, status: 'needs-attention' },
      ],
    },
    {
      id: 'dim-customer',
      label: 'Kundenloyalität',
      score: 83,
      trend: 'up',
      trendDelta: 3,
      description:
        'Sind Kundenbeziehungen institutionalisiert oder hängen sie am persönlichen Netzwerk des Gründers?',
      subItems: [
        { label: 'Durchschnittliche Kundendauer > 2 Jahre', score: 88, status: 'good' },
        { label: 'Beziehung auf Unternehmensebene', score: 72, status: 'good' },
        { label: 'NPS > 50', score: 91, status: 'good' },
        { label: 'Rahmenverträge vorhanden', score: 62, status: 'needs-attention' },
      ],
    },
    {
      id: 'dim-legal',
      label: 'Rechtliche Sauberkeit',
      score: 68,
      trend: 'stable',
      trendDelta: 0,
      description:
        'Sind Verträge, IP-Rechte, Compliance und gesellschaftsrechtliche Struktur exit-ready?',
      subItems: [
        { label: 'Alle Kundenverträge aktuell', score: 75, status: 'good' },
        { label: 'IP-Rechte beim Unternehmen', score: 80, status: 'good' },
        { label: 'Gesellschaftervertrag exit-tauglich', score: 45, status: 'needs-attention' },
        { label: 'DSGVO-Compliance dokumentiert', score: 62, status: 'needs-attention' },
      ],
    },
  ],
}
