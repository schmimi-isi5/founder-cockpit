import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(request: NextRequest) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage' }, { status: 400 })
  }

  const file = formData.get('file') as File | null

  if (!file || file.type !== 'application/pdf') {
    return NextResponse.json({ error: 'Keine gültige PDF-Datei' }, { status: 400 })
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'PDF zu groß (max. 10 MB)' }, { status: 400 })
  }

  try {
    const buffer = await file.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: `Du bist ein Assistent der Betriebswirtschaftliche Auswertungen (BWA) liest.
Extrahiere die folgenden Kennzahlen als JSON. Alle Beträge in Euro (Zahl ohne Tausender-Punkte).
Wenn ein Wert nicht auffindbar ist, setze 0.
Gib NUR das JSON-Objekt zurück, keinen anderen Text.`,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: base64,
              },
            },
            {
              type: 'text',
              text: `Extrahiere aus dieser BWA:
- period: Berichtszeitraum als "YYYY-MM"
- umsatzMtd: Umsatz / Gesamtleistung dieser Periode
- umsatzYtd: Umsatz kumuliert seit Jahresbeginn
- umsatzVorjahrYtd: Vorjahr-Umsatz kumuliert (gleicher Zeitraum)
- ebitYtd: EBIT kumuliert
- ebitMarginPercent: EBIT-Marge in Prozent
- personalkostenYtd: Personalkosten kumuliert
- materialkostenYtd: Wareneinsatz / Materialkosten kumuliert`,
            },
          ],
        },
      ],
    })

    const firstBlock = message.content[0]
    if (!firstBlock || firstBlock.type !== 'text') {
      throw new Error('Claude hat keinen Text zurückgegeben')
    }
    const responseText = firstBlock.text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')

    let extracted: unknown
    try {
      extracted = JSON.parse(responseText)
    } catch {
      throw new Error(`Ungültiges JSON: ${responseText.substring(0, 100)}`)
    }

    return NextResponse.json(extracted)
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Unbekannter Fehler'
    return NextResponse.json({ error: 'Extraktion fehlgeschlagen', detail }, { status: 500 })
  }
}
