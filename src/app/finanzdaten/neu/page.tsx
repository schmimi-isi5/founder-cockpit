'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Upload, Loader2, ChevronRight, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { saveSnapshot } from '@/lib/bwa-storage'
import type { BwaSnapshot } from '@/lib/types'

type Step = 1 | 2 | 3

interface ExtractedData {
  period: string
  umsatzMtd: number
  umsatzYtd: number
  umsatzVorjahrYtd: number
  ebitYtd: number
  ebitMarginPercent: number
  personalkostenYtd: number
  materialkostenYtd: number
}

interface FormState {
  period: string
  umsatzMtd: string
  umsatzYtd: string
  umsatzVorjahrYtd: string
  ebitYtd: string
  ebitMarginPercent: string
  personalkostenYtd: string
  materialkostenYtd: string
  recurringRevenuePercent: string
  topCustomerRevenuePercent: string
}

const EMPTY_FORM: FormState = {
  period: '',
  umsatzMtd: '',
  umsatzYtd: '',
  umsatzVorjahrYtd: '',
  ebitYtd: '',
  ebitMarginPercent: '',
  personalkostenYtd: '',
  materialkostenYtd: '',
  recurringRevenuePercent: '',
  topCustomerRevenuePercent: '',
}

function StepBar({ current }: { current: Step }) {
  const steps = ['Datei wählen', 'KI analysiert', 'Prüfen & Bestätigen']
  return (
    <div className="flex items-center">
      {steps.map((label, i) => {
        const num = (i + 1) as Step
        const isActive = num === current
        const isDone = num < current
        return (
          <div key={label} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                isActive
                  ? 'bg-amber-400/10 text-amber-500 font-medium'
                  : isDone
                    ? 'text-emerald-400'
                    : 'text-muted-foreground/40'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-white'
                    : isDone
                      ? 'bg-emerald-400/20 text-emerald-400'
                      : 'bg-muted/40 text-muted-foreground/40'
                }`}
              >
                {isDone ? '✓' : num}
              </span>
              {label}
            </div>
            {i < 2 && <ChevronRight className="h-3 w-3 text-muted-foreground/25 mx-1 shrink-0" />}
          </div>
        )
      })}
    </div>
  )
}

function InputField({
  label,
  value,
  onChange,
  type = 'number',
  placeholder,
  amber,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  amber?: boolean
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground/70 block mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full bg-background rounded-lg px-3 py-2 text-sm focus:outline-none border ${
          amber
            ? 'border-amber-400/30 focus:border-amber-500/60'
            : 'border-border/40 focus:border-amber-500/40'
        }`}
      />
    </div>
  )
}

export default function BwaUploadPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const setField = useCallback(
    (field: keyof FormState) => (value: string) => setForm((f) => ({ ...f, [field]: value })),
    []
  )

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    if (selectedFile.type !== 'application/pdf') return
    if (selectedFile.size > 10 * 1024 * 1024) return

    setFile(selectedFile)
    setStep(2)
    setExtractError(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      const res = await fetch('/api/bwa/extract', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) {
        setExtractError(data.error ?? 'Extraktion fehlgeschlagen')
        return
      }

      const extracted = data as ExtractedData
      setForm({
        period: extracted.period ?? '',
        umsatzMtd: String(extracted.umsatzMtd ?? ''),
        umsatzYtd: String(extracted.umsatzYtd ?? ''),
        umsatzVorjahrYtd: String(extracted.umsatzVorjahrYtd ?? ''),
        ebitYtd: String(extracted.ebitYtd ?? ''),
        ebitMarginPercent: String(extracted.ebitMarginPercent ?? ''),
        personalkostenYtd: String(extracted.personalkostenYtd ?? ''),
        materialkostenYtd: String(extracted.materialkostenYtd ?? ''),
        recurringRevenuePercent: '',
        topCustomerRevenuePercent: '',
      })
      setStep(3)
    } catch {
      setExtractError('Netzwerkfehler. Bitte erneut versuchen.')
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const dropped = e.dataTransfer.files[0]
      if (dropped) handleFileSelect(dropped)
    },
    [handleFileSelect]
  )

  const canSave =
    form.period.trim() !== '' &&
    form.umsatzYtd.trim() !== '' &&
    form.recurringRevenuePercent.trim() !== '' &&
    form.topCustomerRevenuePercent.trim() !== ''

  const handleSave = () => {
    const snapshot: BwaSnapshot = {
      id: crypto.randomUUID(),
      period: form.period.trim(),
      uploadedAt: new Date().toISOString(),
      filename: file?.name ?? '',
      umsatzMtd: parseFloat(form.umsatzMtd) || 0,
      umsatzYtd: parseFloat(form.umsatzYtd) || 0,
      umsatzVorjahrYtd: parseFloat(form.umsatzVorjahrYtd) || 0,
      ebitYtd: parseFloat(form.ebitYtd) || 0,
      ebitMarginPercent: parseFloat(form.ebitMarginPercent) || 0,
      personalkostenYtd: parseFloat(form.personalkostenYtd) || 0,
      materialkostenYtd: parseFloat(form.materialkostenYtd) || 0,
      recurringRevenuePercent: parseFloat(form.recurringRevenuePercent) || 0,
      topCustomerRevenuePercent: parseFloat(form.topCustomerRevenuePercent) || 0,
    }
    saveSnapshot(snapshot)
    router.push('/finanzdaten')
  }

  return (
    <div className="px-8 py-8 max-w-2xl">
      <Link
        href="/finanzdaten"
        className="text-sm text-muted-foreground/50 hover:text-muted-foreground inline-flex items-center gap-1 mb-8"
      >
        ← Finanzdaten
      </Link>

      <div className="mb-8">
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-fraunces), Georgia, serif' }}
        >
          BWA hochladen
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Betriebswirtschaftliche Auswertung importieren — die KI extrahiert die Kennzahlen
          automatisch.
        </p>
      </div>

      <div className="mb-8">
        <StepBar current={step} />
      </div>

      {step === 1 && (
        <Card className="bg-card border-border/40">
          <CardContent className="px-6 py-8">
            <div
              className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer transition-colors ${
                isDragging
                  ? 'border-amber-500 bg-amber-400/5'
                  : 'border-border/40 hover:border-amber-500/40'
              }`}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('bwa-file-input')?.click()}
            >
              <Upload className="h-10 w-10 text-muted-foreground/30 mb-4" />
              <p className="text-sm font-medium text-foreground mb-1">
                PDF hierher ziehen oder klicken
              </p>
              <p className="text-xs text-muted-foreground/60">BWA als PDF · max. 10 MB</p>
              <input
                id="bwa-file-input"
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleFileSelect(f)
                }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="bg-card border-border/40">
          <CardContent className="px-6 py-16 flex flex-col items-center gap-4">
            {extractError ? (
              <>
                <AlertCircle className="h-10 w-10 text-red-400" />
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">Extraktion fehlgeschlagen</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{extractError}</p>
                </div>
                <button
                  onClick={() => {
                    setStep(1)
                    setFile(null)
                    setExtractError(null)
                  }}
                  className="text-sm text-amber-500 hover:text-amber-400 font-medium"
                >
                  Erneut versuchen
                </button>
              </>
            ) : (
              <>
                <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
                <p className="text-sm font-medium text-foreground">KI liest BWA</p>
                <p className="text-xs text-muted-foreground/60">Dauert ca. 10 Sekunden …</p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Card className="bg-card border-border/40">
            <CardContent className="px-6 py-6 space-y-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                Von KI extrahiert — bitte prüfen
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Periode (YYYY-MM)"
                  value={form.period}
                  onChange={setField('period')}
                  type="text"
                  placeholder="2026-03"
                />
                <InputField
                  label="Umsatz MTD (€)"
                  value={form.umsatzMtd}
                  onChange={setField('umsatzMtd')}
                />
                <InputField
                  label="Umsatz kumuliert YTD (€)"
                  value={form.umsatzYtd}
                  onChange={setField('umsatzYtd')}
                />
                <InputField
                  label="Umsatz Vorjahr YTD (€)"
                  value={form.umsatzVorjahrYtd}
                  onChange={setField('umsatzVorjahrYtd')}
                />
                <InputField
                  label="EBIT YTD (€)"
                  value={form.ebitYtd}
                  onChange={setField('ebitYtd')}
                />
                <InputField
                  label="EBIT-Marge (%)"
                  value={form.ebitMarginPercent}
                  onChange={setField('ebitMarginPercent')}
                />
                <InputField
                  label="Personalkosten YTD (€)"
                  value={form.personalkostenYtd}
                  onChange={setField('personalkostenYtd')}
                />
                <InputField
                  label="Materialkosten YTD (€)"
                  value={form.materialkostenYtd}
                  onChange={setField('materialkostenYtd')}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border border-amber-400/25">
            <CardContent className="px-6 py-6 space-y-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-500/80">
                  Manuell einzutragen
                </h2>
                <p className="text-xs text-muted-foreground/60 mt-1 leading-relaxed">
                  Diese zwei Werte stehen nicht in der BWA und müssen manuell eingetragen werden.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Recurring Revenue Anteil (%)"
                  value={form.recurringRevenuePercent}
                  onChange={setField('recurringRevenuePercent')}
                  placeholder="z. B. 15"
                  amber
                />
                <InputField
                  label="Größter Kunde (% Gesamtumsatz)"
                  value={form.topCustomerRevenuePercent}
                  onChange={setField('topCustomerRevenuePercent')}
                  placeholder="z. B. 35"
                  amber
                />
              </div>
            </CardContent>
          </Card>

          <button
            onClick={handleSave}
            disabled={!canSave}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Bestätigen & speichern
          </button>
        </div>
      )}
    </div>
  )
}
