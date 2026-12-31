"use client"

import { useState } from "react"
import { EyeOff, Pencil, Plus, Trash2 } from "lucide-react"
import { useDeletePrediction, usePredictions, type PredictionAdminRow, type PredictionOutcome } from "@/hooks/usePredictions"
import { useDebounced } from "@/hooks/useDebounced"
import { usePageFiltree } from "@/hooks/usePageFiltree"
import { Confirmer } from "@/components/confirmer"
import { EtatListe, Filtre, Recherche } from "@/components/filtres"
import { FiltrePeriode, useFiltrePeriode } from "@/components/filtre-periode"
import { PaginationListe } from "@/components/pagination-liste"
import { ETATS, PronosticDialog } from "@/components/coupons/pronostic-dialog"
import { NouveauPronostic } from "@/components/coupons/pronostic-nouveau"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const RESULTATS: Record<PredictionOutcome, { label: string; couleur: string }> = {
  won: { label: "Gagné", couleur: "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  lost: { label: "Perdu", couleur: "border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  pending: { label: "En attente", couleur: "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  void: { label: "Annulé", couleur: "border-border bg-muted text-muted-foreground" },
}
const TAILLE = 20

/** Le serveur filtre par jour du pronostic : jour local de la borne choisie. */
const jour = (iso?: string) => {
  if (!iso) return undefined
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function Equipe({ nom, logo }: { nom: string; logo: string }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-1.5 text-center text-sm font-medium">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <img src={logo} alt="" loading="lazy" className="h-9 w-9 object-contain" /> : <span className="h-9 w-9 rounded-full bg-muted" />}
      {nom}
    </span>
  )
}

export function Pronostics() {
  const periode = useFiltrePeriode()
  const [resultat, setResultat] = useState<PredictionOutcome | undefined>()
  const [texte, setTexte] = useState("")
  const recherche = useDebounced(texte)
  const [edite, setEdite] = useState<PredictionAdminRow | null>(null)
  const [aSupprimer, setASupprimer] = useState<PredictionAdminRow | null>(null)
  const [nouveau, setNouveau] = useState(false)
  const supprimer = useDeletePrediction()

  const filtres = {
    from: jour(periode.dates.start_date),
    to: jour(periode.dates.end_date),
    outcome: resultat,
    search: recherche?.trim() || undefined,
  }
  const [page, setPage] = usePageFiltree(filtres)

  const { data, isLoading, isError, isPlaceholderData } = usePredictions({ ...filtres, page, page_size: TAILLE })
  const s = data?.summary

  return (
    <div className="space-y-4">
      <Button className="w-full sm:w-auto" onClick={() => setNouveau(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Ajouter un pronostic
      </Button>
      <FiltrePeriode f={periode} />
      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <Recherche value={texte} onChange={setTexte} placeholder="Équipe, championnat, pari" />
        <Filtre
          label="Résultat"
          tous="Tous les résultats"
          value={resultat}
          onChange={(v) => setResultat(v as PredictionOutcome | undefined)}
          options={Object.entries(RESULTATS).map(([value, r]) => ({ value, label: r.label }))}
        />
      </div>

      <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-6", isPlaceholderData && "opacity-60")}>
        {[
          ["Pronostics", s?.total ?? 0],
          ["Gagnés", s?.won ?? 0],
          ["Perdus", s?.lost ?? 0],
          ["En attente", s?.pending ?? 0],
          ["Réussite", s?.win_rate == null ? "—" : `${s.win_rate.toLocaleString("fr-FR")} %`],
          ["Chance annoncée", s?.announced_rate == null ? "—" : `${s.announced_rate.toLocaleString("fr-FR")} %`],
        ].map(([label, valeur]) => (
          <Card key={label} className="gap-1 p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold tabular-nums">{valeur}</p>
          </Card>
        ))}
      </div>

      <EtatListe chargement={isLoading} erreur={isError} vide={!data?.results.length} texteVide="Aucun pronostic pour ces filtres">
          <ul className={cn("grid gap-3 lg:grid-cols-2", isPlaceholderData && "opacity-60")}>
            {data?.results.map((p) => (
              <li key={p.id} className="flex flex-col gap-3 rounded-lg border bg-card p-4">
                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span className="truncate">{p.competition.name}</span>
                  <span className="shrink-0">
                    {new Date(p.kickoff_at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <Equipe nom={p.home.name} logo={p.home.logo} />
                  <span className="text-center">
                    <span className="block text-lg font-semibold tabular-nums">
                      {p.score_home ?? "–"} : {p.score_away ?? "–"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {p.status === "live" && p.minute ? `${p.minute}'` : ETATS[p.status as keyof typeof ETATS] || p.status}
                    </span>
                  </span>
                  <Equipe nom={p.away.name} logo={p.away.logo} />
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{p.best_market_label}</p>
                    <p className="text-xs text-muted-foreground">{(p.best_market_prob * 100).toFixed(0)} % de chance{p.odd && ` · cote ${p.odd.toLocaleString("fr-FR")}`}{p.model_version === null && " · ajouté à la main"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {!p.is_published && <EyeOff aria-label="Masqué aux clients" className="h-4 w-4 text-muted-foreground" />}
                    <Badge variant="outline" className={RESULTATS[p.outcome]?.couleur}>
                      {RESULTATS[p.outcome]?.label || p.outcome}
                    </Badge>
                    <Button variant="ghost" size="icon" aria-label="Modifier" onClick={() => setEdite(p)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Supprimer" onClick={() => setASupprimer(p)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <PaginationListe page={page} taille={TAILLE} total={data?.count ?? 0} onPage={setPage} />
      </EtatListe>

      <NouveauPronostic open={nouveau} onClose={() => setNouveau(false)} />
      <PronosticDialog pronostic={edite} onClose={() => setEdite(null)} />
      <Confirmer
        open={Boolean(aSupprimer)}
        onClose={() => setASupprimer(null)}
        titre="Supprimer ce pronostic ?"
        bouton="Supprimer"
        danger
        onConfirmer={() => aSupprimer && supprimer.mutate(aSupprimer.id)}
      >
        {aSupprimer && `${aSupprimer.home.name} – ${aSupprimer.away.name}. `}Les clients ne le verront plus et l&apos;IA ne le recréera pas.
      </Confirmer>
    </div>
  )
}
