# UX & Interaktions-Spec — Founder Cockpit

> **Status:** Verbindlich für alle Interaktions- und Informationsarchitektur-Entscheidungen. Komplementär zu `docs/design-system.md` — das Design System regelt die Form, dieses Dokument die Funktion.
>
> **Zielgruppe:** Claude Code bei jedem Prompt, menschliche Reviewer bei jedem Review.
>
> **Pfad im Projekt:** `docs/ux-spec.md`

---

## 1. UX-Mission

Das Founder Cockpit reduziert kognitive Last für einen Nutzer, der bereits zu viele Tools, zu viele Entscheidungen und zu wenig Zeit hat. Jede UX-Entscheidung muss diesem einen Maßstab genügen: **Spart sie dem Unternehmer Zeit, Aufmerksamkeit oder Fehlentscheidungen — oder kostet sie ihn davon?**

Wir bauen kein Produktivitäts-Werkzeug. Wir bauen ein **Aufmerksamkeits-Werkzeug**. Diese Unterscheidung ist UX-relevant: ein Aufmerksamkeits-Werkzeug muss filtern, gewichten, weglassen — nicht mehr darstellen.

---

## 2. Sieben Kernprinzipien

1. **Aufmerksamkeit ist die knappste Ressource.** Mehr Information ist nicht besser. Jeder gezeigte Datenpunkt verdrängt einen anderen aus dem Bewusstsein.

2. **Die KI muss legibel sein.** Jede Empfehlung trägt eine sichtbare Begründung. Black-Box-Output ist verboten. Vertrauen entsteht nur durch Nachvollziehbarkeit.

3. **Hierarchie vor Vollständigkeit.** Es ist besser, drei Dinge prominent zu zeigen als zwanzig gleichwertig. Wenn alles wichtig aussieht, ist nichts wichtig.

4. **Reversibilität als Default.** Aktionen mit Konsequenzen sind umkehrbar oder zumindest dokumentiert. Hard-Confirms nur dort, wo wirklich nötig.

5. **Sprache schlägt Symbol.** Im Zweifel ein klares deutsches Wort statt eines Icons. Icons sind Begleiter, nicht Ersatz.

6. **Zeit ist eine Dimension.** Daten ohne Kontext zu ihrer Frische sind misleading. "Wann zuletzt aktualisiert" gehört zu vielen Elementen.

7. **Eine primäre Aktion pro Bildschirm.** Wenn drei Buttons gleich aussehen, hat der Nutzer keine Führung. Eine dominante Aktion, der Rest sekundär.

---

## 3. Informationsarchitektur

### Drei Ebenen, nicht mehr

Das Cockpit folgt einer klaren Ebenen-Hierarchie:

**Ebene 1 — Briefing.** Das Daily Cockpit (`/`). Maximal verdichtet, narrativ, drei bis fünf Items in Aufmerksamkeit. Kein Drill-Down hier — nur Verweise.

**Ebene 2 — Modul-Übersicht.** Eines der acht Top-Level-Module (Portfolio Radar, FII, etc.). Mittlere Verdichtung, gefiltert, sortierbar.

**Ebene 3 — Detail.** Einzelnes Projekt, einzelne Aufgabe, einzelne Entscheidung. Vollständige Information, eine Entität pro Bildschirm.

Mehr als drei Ebenen ist ein Strukturproblem. Wenn ein Modul Sub-Sub-Sub-Navigation braucht, ist die Informationsarchitektur falsch.

### Progressive Disclosure

**Default: weniger zeigen.** Sekundäre Details sind unter Klick verborgen (Sheet, Modal, expand). Beispiele:

- Aufgaben-Karte zeigt Title, KI-Begründung in einem Satz, Score — Detail-Dimensionen erst im Sheet
- Projekt-Karte zeigt Status und Wert — vollständige Risiken erst im Drill-Down
- FII-Indikator zeigt aktuellen Wert und Trend — historische Trajektorie erst im Modal

**Ausnahme: wenn ein zusätzliches Klick-Hindernis den Workflow bricht.** Die täglichen drei Entscheidungen auf dem Briefing dürfen nicht hinter Klicks versteckt sein — sie sind das Briefing.

### Navigation

**Persistente Sidebar.** Immer sichtbar. Aktiver Eintrag eindeutig markiert. Niemals Hamburger-Menü auf Desktop.

**Breadcrumbs in Detail-Views.** `Portfolio Radar / Bauer Maschinenbau GmbH` als Pfad oberhalb des Headers. Klickbar, leitet zurück.

**Cmd+K Quick-Switcher (optional).** Wenn umgesetzt: für schnelles Springen zwischen Projekten, Aufgaben, Modulen. shadcn's `command`-Komponente.

**Kein Back-Button im UI.** Browser-Back muss zuverlässig funktionieren — das ist Aufgabe der Routing-Implementierung, nicht der UI.

---

## 4. KI-Legibilität (kritisch)

Dies ist das wichtigste UX-Differenzierungsmerkmal des Cockpits. Eigene Sektion.

### Drei Stufen der Erklärbarkeit

**Stufe 1 — Begründungszeile (immer sichtbar).**
Jede KI-Empfehlung trägt eine ein-Satz-Begründung direkt neben oder unter sich. Beispiele:
- *"Hoher Cashflow-Effekt, aber erhöht Konzentrationsrisiko bei Bauer GmbH."*
- *"Empfehlung Delegation: Founder-Touch in dieser Kategorie liegt 40% über Quartalsziel."*

**Stufe 2 — Erweiterte Begründung (auf Klick).**
Im Detail-Sheet einer Aufgabe oder Empfehlung: vollständige Begründung in 3-5 Sätzen plus dimensionale Aufschlüsselung (welche Faktoren wie stark beigetragen haben). Optional als Bar- oder Radar-Chart.

**Stufe 3 — Datenquellen (auf weitere Anfrage).**
Welche konkreten Datenpunkte (welche E-Mails, welche Tickets, welche Kennzahlen) haben zur Empfehlung geführt? Verfügbar über einen "Datengrundlage anzeigen"-Link im Detail.

### Konfidenz-Signale

KI-Empfehlungen mit unterschiedlicher Sicherheit werden unterschiedlich dargestellt:

- **Hohe Konfidenz:** Empfehlung klar formuliert, fett oder hervorgehoben
- **Mittlere Konfidenz:** Empfehlung mit Modulverben ("könnte sinnvoll sein", "deutet darauf hin")
- **Niedrige Konfidenz:** Als "Beobachtung" gelabelt, nicht als "Empfehlung". Keine Aktions-Buttons direkt daneben.

### Override-Patterns

Der Nutzer muss jederzeit gegen die KI entscheiden können — und diese Gegenentscheidung wird mit derselben Sorgfalt dokumentiert wie eine KI-Befolgung. Im Decision Journal: KI-Empfehlung und Founder-Entscheidung als gleichwertige Felder, plus Reasoning-Feld für die Begründung.

### Verbote

- ❌ KI-Empfehlung ohne Begründung
- ❌ "Vertrauen Sie uns"-Patterns ohne Erklärung
- ❌ Übertrieben sichere Formulierungen bei datendünnen Empfehlungen
- ❌ Verschleierung, wann die KI etwas nicht weiß

---

## 5. Kognitive Last managen

### Eine primäre Aufgabe pro Bildschirm

Jeder Bildschirm hat genau eine Hauptaufgabe, die er erfüllt. Beispiele:

- Daily Cockpit: "Was muss ich heute wissen?"
- Priorisierungs-Workbench: "Was tue ich als Nächstes und warum?"
- Founder-Index: "Wie unabhängig ist mein Geschäft von mir?"

Wenn ein Bildschirm zwei Hauptaufgaben hat, ist er falsch geschnitten.

### Zahlen-Budget pro Bildschirm

**Faustregel:** Maximal sieben prominente Zahlen pro Bildschirm. Mehr werden nicht parallel verarbeitet — sie werden zu Tapete.

Daily Cockpit: drei bis fünf KPIs maximal.
Founder-Index: Composite-Score plus sieben Indikatoren ist die Obergrenze (und auch das schon viel).
Modul-Listen: einzelne Zeilen können viele Zahlen tragen, weil sie sequentiell gelesen werden, nicht parallel.

### Default-Sortierung als Hilfe

Listen kommen vor-sortiert, nach dem für die Aufgabe sinnvollsten Kriterium:

- Aufgaben → nach KI-Priorität absteigend
- Projekte → nach Risiko oder nach letzter Aktivität (kontextabhängig)
- Entscheidungen → chronologisch, neueste zuerst
- Signale → nach Severity

Der Nutzer kann umsortieren, muss aber nicht. Default-Sortierung trifft die wahrscheinlichste Absicht.

### Filter zurückhaltend

Filter ja, aber zwei bis drei pro Modul reichen. Wenn fünf Filter nötig erscheinen, ist die zugrunde liegende Datenstruktur zu unscharf.

---

## 6. Interaktionspatterns

### Empty States

Empty States sind keine Fehler — sie sind matter-of-fact Aussagen.

**Erstmaliger Empty State (noch keine Daten):**
- Hauptzeile sachlich: "Decision Journal noch leer"
- Sekundärzeile mit konkretem ersten Schritt: "Erste Entscheidung dokumentieren?"
- Ein primärer Action-Button, kein Karussell von Optionen

**Empty durch Filter (keine Treffer):**
- "Keine Aufgaben mit diesen Filtern"
- Sekundärzeile: "Filter zurücksetzen" als sekundärer Action-Link

**Empty State als positive Aussage:**
- "Keine aktiven Signale — ruhig im System"
- "Keine offenen Entscheidungen heute"

Niemals: Cartoon-Illustrationen, "Oops! Nothing here"-Tonalität, "Get started"-Marketing-Sprache.

### Loading States

**Skeleton Loaders bevorzugt** über Spinner. Sie kommunizieren Struktur und reduzieren wahrgenommene Wartezeit.

**Skeleton-Regeln:**
- Pulse-Animation langsam (1.5-2s pro Zyklus)
- Background-Farbe `--color-surface-2` mit dezentem Schimmer in `--color-surface-3`
- Form der Skeletons ähnlich der erwarteten Inhalte

**Spinner nur akzeptabel für:**
- Inline-Aktionen (Button-Submit)
- Hintergrund-Prozesse ohne Layout-Impact

**Niemals:**
- "Loading..." als reiner Text
- Animationen länger als 3 Sekunden ohne Fortschritts-Information

### Error States

Drei Schweregrade:

**Inline-Fehler (Form-Validation, lokale Probleme):**
- Klein, neben dem betroffenen Feld
- Konkret: "Datum muss in der Zukunft liegen" statt "Ungültige Eingabe"
- Status-Rot, kein Hintergrund-Fill

**Section-Level-Fehler (Daten konnten nicht geladen werden):**
- Karte mit Erklärung und Retry-Aktion
- "Daten konnten nicht geladen werden. Erneut versuchen."

**Page-Level-Fehler (kritisch):**
- 404, 500, etc.
- Eigene Seite mit klarer Sprache und Navigations-Möglichkeit
- Niemals Stacktrace im Production-Build

### Success Feedback

**Subtil bevorzugt über Toast-Spam.** Wenn der Nutzer eine Aktion ausführt, sollte der visuelle Zustand selbst zeigen, dass sie erfolgte — nicht eine separate Bestätigungs-Notification.

**Toast nur wenn:**
- Aktion erfolgte aber Seite hat sich nicht sichtbar verändert
- Aktion war im Hintergrund (Auto-Save, etc.)
- Wichtige Folge-Information übermittelt werden muss

**Toast-Regeln:**
- Position: unten rechts oder unten mittig
- Auto-dismiss nach 4-5 Sekunden
- Eine Toast-Notification gleichzeitig, nicht stapelnd
- Keine Confetti-Animation beim Erscheinen

### Confirmation Dialogs

**Default: keine Confirmation.** Aktionen sind reversibel.

**Confirmation nur bei:**
- Tatsächlich irreversiblen Aktionen (z.B. permanentes Löschen ohne Papierkorb)
- Aktionen mit größerer Außenwirkung (E-Mail-Versand, etc.)
- Aktionen mit finanzieller Konsequenz

**Confirmation-Pattern:**
- Konkreter Text: "Diese Entscheidung wird gelöscht und ist nicht wiederherstellbar."
- Zwei Buttons: primärer Action mit konkretem Verb ("Löschen"), sekundärer "Abbrechen"
- Niemals: "Sind Sie sicher?" ohne Kontext
- Niemals: Standard-Browser-Confirms

### Destructive Actions

Visuell vom Rest abgesetzt:
- Button-Variante mit Status-Rot-Text (kein Hintergrund-Fill)
- In Listen am rechten Rand oder im Detail-Sheet, nicht prominent
- Keyboard-Confirmation (Enter triggert nicht ungewollt)

### Undo

Wo immer möglich: **Undo statt Confirmation.** Nach destruktiver Aktion ein Toast mit "Rückgängig"-Link für 8-10 Sekunden. Das fühlt sich besser an als jede vorherige Bestätigung.

---

## 7. Microcopy

### Tonalität

**Ruhig, autoritativ, präzise.** Wie ein Senior-Berater am Morgen. Niemals Marketing, niemals "Cute".

### Button-Labels

**Konkrete Verben statt generische:**
- ✅ "Entscheidung dokumentieren"
- ✅ "Aufgabe delegieren"
- ✅ "Indikator-Detail öffnen"
- ❌ "Submit"
- ❌ "OK"
- ❌ "Weiter" (wenn klarer geht)

### Empty State Beispiele

- "Keine aktiven Signale — ruhig im System"
- "Decision Journal noch leer"
- "Keine Aufgaben mit aktuellen Filtern"
- "Keine Entscheidungen ausstehend"
- "Portfolio noch leer — erstes Projekt anlegen?"

### Form Labels

Knapp, präzise, ohne Hilfsverben:
- ✅ "Begründung"
- ✅ "Erwartetes Ergebnis"
- ✅ "Review-Datum"
- ❌ "Bitte geben Sie Ihre Begründung ein"
- ❌ "Hier können Sie das Datum auswählen"

### Hilfetexte

Nur wo wirklich nötig. Wenn ein Feld einen Hilfetext braucht, ist es vielleicht falsch benannt. Hilfetext in Caption-Größe direkt unter dem Feld, `--color-text-tertiary`.

### Fehlertexte

**Konkret, nicht moralisch:**
- ✅ "Datum muss in der Zukunft liegen"
- ✅ "Mindestens 3 Zeichen"
- ✅ "Diese E-Mail-Adresse ist nicht erreichbar"
- ❌ "Ungültige Eingabe"
- ❌ "Bitte korrigieren Sie Ihre Eingabe"
- ❌ "Das hat leider nicht geklappt 😔"

### Notifications & Signale

KI-Texte und Signal-Beschreibungen folgen einem narrativen Stil:
- ✅ "Antwortzeit zu Kunde Schneider AG ist über 14 Tage von 4h auf 38h gestiegen. Eskalations-Muster erkannt."
- ❌ "ALERT: Kunde Schneider AG response time degradation"

---

## 8. Datendarstellung

### Tabellen

**Zeilen-Höhe konsistent.** Bevorzugt 48-56px für Standard-Tabellen, 40-44px für sehr dichte Daten.

**Zebra-Streifen vermeiden.** Subtile Border zwischen Zeilen reicht. Wenn Striping nötig ist, ist die Hierarchie unklar.

**Erste Spalte ist Anker.** Meist der Name oder die Identität — wirklich linksbündig, leicht hervorgehoben.

**Zahlen rechtsbündig.** Mit tabular-nums. Einheiten konsistent (alle Beträge mit gleichem Decimal-Format).

**Sortier-Indikatoren subtil.** Pfeil oder Caret nach Header-Text, nur an der aktuell sortierten Spalte sichtbar.

**Sticky Header bei langen Tabellen.** Mit subtilem Border, keine harte Schatten-Trennung.

### Dashboards

**Hierarchie in drei Zonen:**
- Hero-Zone (oben): 1-2 wichtigste Aussagen, groß
- Sekundärzone (mittig): Detail-Bereich, mehrspaltig
- Tertiärzone (unten): Historische Daten, ergänzende Information

**Keine "Bento-Box" mit gleichgewichteten Kacheln.** Eine Karte dominiert, andere ordnen sich unter.

### Zeitachsen

**Default-Zeitfenster pro Modul vordefinieren:**
- Founder-Index: 12 Monate
- Enterprise Value: 12 Monate
- Decision Journal: 90 Tage
- Aufgaben: 30 Tage

**Zoom-Optionen erst sekundär.** Default-Sicht erfüllt 80% der Bedürfnisse — alles weitere ist zusätzliche Funktion, nicht Pflicht.

### Trend-Indikatoren

Pro Indikator: aktueller Wert + Veränderung zu Vorperiode.

**Format:**
- Wert groß
- Daneben oder darunter klein: Pfeil + Differenz, Farbe nach Status
- "vs. Vormonat" oder "Q-on-Q" als Caption

**Beispiel:**
```
58 / 100        ↗ +3 pp
Composite       vs. Vormonat
```

### Last Updated

Datensätze, die Aktualität wichtig macht, tragen einen "Stand"-Hinweis:
- Format: "Stand: 04.06.2026, 06:42" oder "Aktualisiert vor 8 Minuten"
- Position: dezent oben rechts oder unter dem Daten-Element
- Bei veralteten Daten (>24h für Live-Daten): farblich markieren

---

## 9. Time & Temporality

Zeit ist Kernkonzept in einem Briefing-Tool. Sechs Regeln:

1. **Tageszeitliche Begrüßung.** "Guten Morgen", "Guten Tag", "Guten Abend" je nach Uhrzeit. Setzt den Ton.

2. **Relative Zeit menschlich.** "vor 2 Tagen", "heute morgen", "gestern um 14:30" — nicht "2024-06-02T14:30:00Z".

3. **Absolute Zeit für Archive.** In Logs, Journal-Einträgen, Detail-Views: vollständiges Datum.

4. **Frische signalisieren.** Wenn ein Datenpunkt älter als erwartet ist, sichtbar machen: "Daten vom Vortag" als kleines Label.

5. **Was hat sich geändert.** Komponenten zeigen, was seit letztem Besuch oder seit letzter Woche neu/anders ist. Subtiler Indikator (kleiner Punkt, "Neu"-Badge).

6. **Termin-Sensitivität.** Aufgaben mit Frist <48h fallen visuell ins Auge, ohne in Panik zu verfallen. Status-Amber, nicht blinkendes Rot.

---

## 10. Vertrauen & Provenienz

In einem KI-getriebenen Tool ist Vertrauen die zentrale UX-Aufgabe.

### Quellenangaben

Wo immer eine KI-Aussage auf Daten basiert, sollten die Quellen prinzipiell zugänglich sein:
- "Basis: 23 E-Mails der letzten 14 Tage, 4 Termine"
- "Berechnet aus Ticket-System (47 Vorgänge), CRM"

Diese Information muss nicht prominent sein, aber zugänglich (z.B. via Tooltip oder "Datengrundlage"-Link).

### Genauigkeitsangaben

Bei Schätzungen, Forecasts oder Mustern: Konfidenz sichtbar machen.
- "Hohes Konfidenzniveau" / "Moderate Konfidenz" / "Frühes Muster" als Label
- Niemals Zahlen suggerieren, die Präzision vortäuschen (kein "Wahrscheinlichkeit 73,2%")

### Audit Trail

Jede KI-Empfehlung im Decision Journal nachvollziehbar. Wenn der Nutzer eine alte Entscheidung anschaut, sieht er, was die KI damals empfohlen hat und auf welcher Datenbasis. Dies ist gleichzeitig UX und Due-Diligence-Asset.

---

## 11. Accessibility-Grundlagen

Wir bauen kein vollständig WCAG-2.1-AA-konformes System im MVP, aber die Basisregeln gelten:

### Pflicht

- **Tastaturnavigation** funktioniert für alle Aktionen: Tab-Reihenfolge logisch, Focus-States sichtbar, Enter aktiviert Buttons, Escape schließt Dialoge.
- **Focus-Indicator sichtbar.** Mindestens 2px Outline in `--color-accent` mit 2px Offset. Kein `outline: none` ohne Ersatz.
- **Kontrastverhältnis** mindestens 4.5:1 für Body-Text, 3:1 für große Texte. Tools zur Prüfung: WebAIM Contrast Checker.
- **Semantisches HTML.** `<button>` für Buttons, `<nav>` für Navigation, `<main>` für Hauptinhalt. Keine `<div>`-mit-onClick-Pattern.
- **Alt-Text** für sinntragende Bilder. Dekorative Bilder mit `alt=""`.
- **Labels für Form-Inputs.** Entweder sichtbar oder via `aria-label`.

### Nice-to-have im MVP

- ARIA-Live-Regionen für Toast-Notifications
- Skip-Link "Zum Hauptinhalt springen" vor der Navigation
- Reduzierte-Bewegung-Respekt (`prefers-reduced-motion: reduce`)

### Verbote

- ❌ Farbe als einziger Informationsträger (immer auch Form, Position, Label)
- ❌ Auto-Play oder Auto-Refresh ohne Pause-Möglichkeit
- ❌ Modals ohne Schließ-Mechanismus (X-Button und Escape)
- ❌ Tabindex-Werte größer als 0

---

## 12. Forms & Eingaben

### Grundregeln

- **Inline-Validierung verzögert.** Erst nach Verlassen des Felds validieren, nicht bei jedem Tastendruck.
- **Smart Defaults.** Felder mit wahrscheinlichen Werten vorbefüllen (heutiges Datum, letzte Auswahl).
- **Optional sichtbar machen, nicht Pflicht.** Wenn die meisten Felder Pflicht sind, "Optional" markieren statt "Pflicht". Reduziert visuelle Last.

### Field Groups

Logisch zusammenhörende Felder visuell gruppieren mit Spacing (32-48px) zwischen Gruppen. Keine sichtbaren Group-Borders nötig.

### Submit-Pattern

- Primary-Button mit konkretem Verb am Ende des Forms
- Sekundär: "Abbrechen" oder "Verwerfen" links neben Primary, weniger prominent
- Bei langen Forms: Submit auch oben (sticky) oder nach jeder Section

### Auto-Save

Wo möglich Auto-Save statt explizitem Save. Status-Indicator: "Gespeichert vor 2 Sek" subtil sichtbar.

---

## 13. UX-Audit-Checklist

Pro Modul bzw. Bildschirm durchgehen:

**Aufmerksamkeits-Hierarchie:**
- [ ] Gibt es genau eine primäre Aktion / Aussage?
- [ ] Können die wichtigsten 3 Informationen ohne Scrollen erfasst werden?
- [ ] Ist die Zahlen-Dichte unter dem Budget von ~7 prominenten Zahlen?

**KI-Legibilität:**
- [ ] Trägt jede KI-Empfehlung eine sichtbare Begründung?
- [ ] Ist die Konfidenz erkennbar (oder zumindest nicht überpräzise suggeriert)?
- [ ] Sind die Datenquellen prinzipiell zugänglich?

**Interaktion:**
- [ ] Sind Empty States vorhanden und nicht apologetisch formuliert?
- [ ] Gibt es Loading States (Skeleton bevorzugt)?
- [ ] Sind Error States konkret und actionable?
- [ ] Confirmation Dialogs nur wo wirklich nötig?

**Microcopy:**
- [ ] Sind Button-Labels konkrete Verben?
- [ ] Sind Empty State Texte matter-of-fact?
- [ ] Sind Fehlermeldungen konkret und ohne Schuldzuweisung?

**Zeit:**
- [ ] Tageszeitliche Begrüßung im Daily Cockpit?
- [ ] "Stand: …"-Information bei relevanten Datenelementen?
- [ ] Relative Zeit ("vor 2 Stunden") wo passend?

**Navigation:**
- [ ] Sidebar konsistent, aktiver Eintrag eindeutig?
- [ ] Drill-Down-Pfade funktionieren (Browser-Back ebenso)?
- [ ] Maximale Tiefe 3 Ebenen?

**Accessibility-Basics:**
- [ ] Tastaturnavigation durchlaufbar?
- [ ] Focus-States sichtbar?
- [ ] Kontrast für Body-Text ≥ 4.5:1?
- [ ] Semantisches HTML statt Div-Suppe?

---

## 14. Wann von dieser Spec abweichen

Wie beim Design System: Abweichungen sind möglich, müssen aber begründet werden.

**Gültige Begründungen:**
- A/B-Test mit Lernziel
- Accessibility-Anforderung übersteigt UX-Vorgabe
- Daten-Charakteristik erfordert anderen Pattern (z.B. ML-Datensatz, der wirklich 20 Zahlen parallel braucht)

**Keine gültigen Begründungen:**
- "Macht Spaß, anders zu sein"
- "Standard-Library hatte das nicht"
- "Sieht schicker aus"

Bei wiederkehrenden Abweichungen: zurück in diese Spec, Update einarbeiten.
