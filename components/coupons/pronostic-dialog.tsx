"use client"

import { useEffect, useState } from "react"
import { useUpdatePrediction, type PredictionAdminRow, type PredictionOutcome, type PredictionUpdateInput } from "@/hooks/usePredictions"
import { Champ, Fenetre, Interrupteur, Section } from "@/components/fenetre"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "react-hot-toast"

export const PARIS = {
  home: "Victoire domicile",
  draw: "Match nul",
  away: "Victoire extérieur",
  double_chance_1x: "Double chance 1X",
  double_chance_12: "Double chance 12",
  double_chance_x2: "Double chance X2",
  over_25: "Plus de 2.5 buts",
  under_25: "Moins de 2.5 buts",
  ah_home_plus_1: "Handicap dom +1",
  ah_away_plus_1: "Handicap ext +1",
  home_minus_15: "Domicile -1.5 buts",
  home_minus_25: "Domicile -2.5 buts",
  away_minus_15: "Extérieur -1.5 buts",
}
const CONFIANCE = { low: "Faible", medium: "Moyenne", high: "Élevée" }
export const ETATS = { scheduled: "À venir", live: "En direct", finished: "Terminé", postponed: "Reporté", cancelled: "Annulé" }
const RESULTATS = { auto: "Calculé avec le score", pending: "En attente", won: "Gagné", lost: "Perdu", void: "Annulé / remboursé" }

export function Liste({ id, value, options, onChange }: { id: string; value: string; options: Record<string, string>; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(options).map(([v, label]) => (
          <SelectItem key={v} value={v}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const nombre = (v: string) => (v.trim() === "" ? null : Number(v))

export function PronosticDialog({ pronostic: p, onClose }: { pronostic: PredictionAdminRow | null; onClose: () => void }) {
  const modifier = useUpdatePrediction()
  const [f, setF] = useState({ pari: "", label: "", proba: "", confiance: "medium", etat: "scheduled", dom: "", ext: "", resultat: "auto", publie: true })
  const change = (c: Partial<typeof f>) => setF((avant) => ({ ...avant, ...c }))

  useEffect(() => {
    if (!p) return
    setF({
      pari: p.best_market,
      label: p.best_market_label,
      proba: (p.best_market_prob * 100).toFixed(1),
      confiance: p.confidence_level,
      etat: p.status,
      dom: p.score_home?.toString() ?? "",
      ext: p.score_away?.toString() ?? "",
      resultat: "auto",
      publie: p.is_published,
    })
  }, [p])

  const enregistrer = () => {
    if (!p) return
    if (f.etat === "finished" && (f.dom === "" || f.ext === "")) return void toast.error("Mettez le score des deux équipes")
    // On n'envoie que ce qui a changé : le reste continue d'être mis à jour par l'IA.
    const data: PredictionUpdateInput = {}
    if (f.pari !== p.best_market) data.best_market = f.pari
    if (f.label !== p.best_market_label) data.best_market_label = f.label
    if (f.proba !== (p.best_market_prob * 100).toFixed(1)) data.best_market_prob = Number(f.proba) / 100
    if (f.confiance !== p.confidence_level) data.confidence_level = f.confiance as "low" | "medium" | "high"
    if (f.publie !== p.is_published) data.is_published = f.publie
    if (f.etat !== p.status || nombre(f.dom) !== p.score_home || nombre(f.ext) !== p.score_away) {
      data.status = f.etat
      data.score_home = nombre(f.dom)
      data.score_away = nombre(f.ext)
    }
    if (f.resultat !== "auto") data.outcome = f.resultat as PredictionOutcome
    if (!Object.keys(data).length) return onClose()
    modifier.mutate({ id: p.id, data }, { onSuccess: onClose })
  }

  return (
    <Fenetre
      open={Boolean(p)}
      onOpenChange={(v) => !v && onClose()}
      titre={p ? `${p.home.name} – ${p.away.name}` : "Pronostic"}
      description={p ? `${p.competition.name} · ${new Date(p.kickoff_at).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}` : ""}
      onSubmit={enregistrer}
      occupe={modifier.isPending}
    >
      <Section titre="Score">
        <Champ id="etat" label="État du match">
          <Liste id="etat" value={f.etat} options={ETATS} onChange={(etat) => change({ etat })} />
        </Champ>
        <div className="grid grid-cols-2 items-end gap-4">
          <Champ id="dom" label={p?.home.name || "Domicile"}>
            <Input id="dom" type="number" inputMode="numeric" min="0" max="99" value={f.dom} onChange={(e) => change({ dom: e.target.value })} />
          </Champ>
          <Champ id="ext" label={p?.away.name || "Extérieur"}>
            <Input id="ext" type="number" inputMode="numeric" min="0" max="99" value={f.ext} onChange={(e) => change({ ext: e.target.value })} />
          </Champ>
        </div>
        <Champ id="resultat" label="Résultat du pronostic">
          <Liste id="resultat" value={f.resultat} options={RESULTATS} onChange={(resultat) => change({ resultat })} />
        </Champ>
      </Section>
      <Section titre="Pari conseillé">
        <Champ id="pari" label="Pari">
          <Liste id="pari" value={f.pari} options={PARIS} onChange={(pari) => change({ pari, label: PARIS[pari as keyof typeof PARIS] })} />
        </Champ>
        <Champ id="label" label="Texte vu par le client">
          <Input id="label" value={f.label} onChange={(e) => change({ label: e.target.value })} maxLength={80} required />
        </Champ>
        <div className="grid grid-cols-2 gap-4">
          <Champ id="proba" label="Chance (%)">
            <Input id="proba" type="number" min="0" max="100" step="0.1" value={f.proba} onChange={(e) => change({ proba: e.target.value })} required />
          </Champ>
          <Champ id="confiance" label="Confiance">
            <Liste id="confiance" value={f.confiance} options={CONFIANCE} onChange={(confiance) => change({ confiance })} />
          </Champ>
        </div>
        <Interrupteur id="publie" label="Visible par les clients" checked={f.publie} onChange={(publie) => change({ publie })} />
      </Section>
    </Fenetre>
  )
}
