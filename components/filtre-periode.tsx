"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type Periode = "tout" | "aujourdhui" | "hier" | "7j" | "30j" | "mois" | "perso"

export interface Dates {
  start_date?: string
  end_date?: string
}

const PERIODES: { value: Periode; label: string }[] = [
  { value: "tout", label: "Tout" },
  { value: "aujourdhui", label: "Aujourd'hui" },
  { value: "hier", label: "Hier" },
  { value: "7j", label: "7 jours" },
  { value: "30j", label: "30 jours" },
  { value: "mois", label: "Ce mois" },
  { value: "perso", label: "Personnalisé" },
]

/** Bornes avec l'heure : pour l'API, une date seule vaut minuit et la dernière journée serait perdue. */
export function calculerDates(periode: Periode, du: string, au: string, maintenant = new Date()): Dates {
  const jour = (decalage: number) =>
    new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + decalage)
  const debut = (d: Date) => d.toISOString()
  const fin = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).toISOString()

  switch (periode) {
    case "aujourdhui":
      return { start_date: debut(jour(0)), end_date: fin(jour(0)) }
    case "hier":
      return { start_date: debut(jour(-1)), end_date: fin(jour(-1)) }
    case "7j":
      return { start_date: debut(jour(-6)), end_date: fin(jour(0)) }
    case "30j":
      return { start_date: debut(jour(-29)), end_date: fin(jour(0)) }
    case "mois":
      return {
        start_date: debut(new Date(maintenant.getFullYear(), maintenant.getMonth(), 1)),
        end_date: fin(jour(0)),
      }
    case "perso": {
      const [a, b] = du && au && du > au ? [au, du] : [du, au]
      return {
        start_date: a ? debut(new Date(`${a}T00:00:00`)) : undefined,
        end_date: b ? fin(new Date(`${b}T00:00:00`)) : undefined,
      }
    }
    default:
      return {}
  }
}

export function useFiltrePeriode() {
  const [periode, setPeriode] = useState<Periode>("tout")
  const [du, setDu] = useState("")
  const [au, setAu] = useState("")
  const dates = useMemo(() => calculerDates(periode, du, au), [periode, du, au])
  return { periode, setPeriode, du, setDu, au, setAu, dates, filtre: Boolean(dates.start_date || dates.end_date) }
}

export function FiltrePeriode({ f }: { f: ReturnType<typeof useFiltrePeriode> }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PERIODES.map((p) => (
          <Button
            key={p.value}
            size="sm"
            variant={f.periode === p.value ? "default" : "outline"}
            aria-pressed={f.periode === p.value}
            onClick={() => f.setPeriode(p.value)}
          >
            {p.label}
          </Button>
        ))}
      </div>
      {f.periode === "perso" && (
        <div className="flex flex-wrap gap-4">
          <div className="space-y-1">
            <Label htmlFor="periode-du">Du</Label>
            <Input id="periode-du" type="date" value={f.du} onChange={(e) => f.setDu(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="periode-au">Au</Label>
            <Input id="periode-au" type="date" value={f.au} onChange={(e) => f.setAu(e.target.value)} />
          </div>
        </div>
      )}
    </div>
  )
}
