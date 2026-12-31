"use client"

import { useEffect, useState } from "react"
import { Check, Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"
import { useCreatePrediction, useMatchsAVenir, type MatchAVenir } from "@/hooks/usePredictions"
import { useDebounced } from "@/hooks/useDebounced"
import { Liste, PARIS } from "@/components/coupons/pronostic-dialog"
import { Champ, Fenetre, Interrupteur, Section } from "@/components/fenetre"
import { Recherche } from "@/components/filtres"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Les matchs sont rangés par jour à l'heure du serveur (UTC). */
const jour = (decalage: number) => new Date(Date.now() + decalage * 86_400_000).toISOString().slice(0, 10)
const heure = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
const VIDE = { pari: "home", label: PARIS.home, proba: "", publie: true }

function Equipe({ nom, logo }: { nom: string; logo: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <img src={logo} alt="" className="h-5 w-5 shrink-0 object-contain" /> : <span className="h-5 w-5 shrink-0 rounded-full bg-muted" />}
      <span className="truncate text-sm font-medium">{nom}</span>
    </span>
  )
}

function Match({ m, choisi, onClick }: { m: MatchAVenir; choisi?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={m.deja || !onClick}
      aria-pressed={choisi}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border p-3 text-left",
        choisi ? "border-primary bg-primary/10" : "enabled:hover:border-primary/50",
        m.deja && "opacity-50",
      )}
    >
      <span className="min-w-0 flex-1 space-y-1">
        <span className="block truncate text-xs text-muted-foreground">
          {heure(m.kickoff_at)} · {m.competition}
          {m.country && ` (${m.country})`}
          {m.deja && " · déjà un pronostic"}
        </span>
        <Equipe nom={m.home.name} logo={m.home.logo} />
        <Equipe nom={m.away.name} logo={m.away.logo} />
      </span>
      {choisi && <Check className="h-5 w-5 shrink-0 text-primary" />}
    </button>
  )
}

export function NouveauPronostic({ open, onClose }: { open: boolean; onClose: () => void }) {
  const creer = useCreatePrediction()
  const [decalage, setDecalage] = useState(0)
  const [texte, setTexte] = useState("")
  const [match, setMatch] = useState<MatchAVenir | null>(null)
  const [f, setF] = useState(VIDE)
  const change = (c: Partial<typeof VIDE>) => setF((avant) => ({ ...avant, ...c }))
  const recherche = useDebounced(texte)
  const { data, isLoading, isError } = useMatchsAVenir({ date: jour(decalage), search: recherche?.trim() || undefined }, open)

  useEffect(() => {
    if (!open) return
    setDecalage(0)
    setTexte("")
    setMatch(null)
    setF(VIDE)
  }, [open])

  const enregistrer = () => {
    if (!match) return void toast.error("Choisissez un match")
    creer.mutate(
      {
        match_id: match.match_id,
        date: jour(decalage),
        best_market: f.pari,
        best_market_label: f.label,
        best_market_prob: Number(f.proba) / 100,
        is_published: f.publie,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Fenetre
      open={open}
      onOpenChange={(v) => !v && onClose()}
      titre="Nouveau pronostic"
      description="Le client voit la même carte que pour les pronostics de l'IA."
      onSubmit={enregistrer}
      occupe={creer.isPending}
      bloque={!match}
    >
      <Section
        titre="Match"
        action={
          match && (
            <Button type="button" variant="outline" size="sm" onClick={() => setMatch(null)}>
              Changer
            </Button>
          )
        }
      >
        {match ? (
          <Match m={match} choisi />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {["Aujourd'hui", "Demain"].map((label, i) => (
                <Button key={label} type="button" size="sm" variant={decalage === i ? "default" : "outline"} aria-pressed={decalage === i} onClick={() => setDecalage(i)}>
                  {label}
                </Button>
              ))}
            </div>
            <Recherche value={texte} onChange={setTexte} placeholder="Équipe, championnat ou pays" />
            {isLoading ? (
              <Loader2 className="mx-auto my-6 h-6 w-6 animate-spin text-muted-foreground" />
            ) : isError ? (
              <p className="py-4 text-center text-sm text-destructive">Les matchs n&apos;ont pas pu être chargés. Réessayez plus tard.</p>
            ) : !data?.results.length ? (
              <p className="py-4 text-center text-sm text-muted-foreground">Aucun match à venir. Écrivez les noms en anglais si besoin (Ivory-Coast).</p>
            ) : (
              <div className="space-y-2">
                {data.results.map((m) => (
                  <Match key={m.match_id} m={m} onClick={() => setMatch(m)} />
                ))}
                {data.count > data.results.length && (
                  <p className="text-center text-xs text-muted-foreground">{data.count - data.results.length} autres matchs : cherchez une équipe ou un pays.</p>
                )}
              </div>
            )}
          </>
        )}
      </Section>
      {match && (
        <Section titre="Pari conseillé">
          <Champ id="n-pari" label="Pari">
            <Liste id="n-pari" value={f.pari} options={PARIS} onChange={(pari) => change({ pari, label: PARIS[pari as keyof typeof PARIS] })} />
          </Champ>
          <Champ id="n-label" label="Texte vu par le client">
            <Input id="n-label" value={f.label} onChange={(e) => change({ label: e.target.value })} maxLength={80} required />
          </Champ>
          <Champ id="n-proba" label="Chance (%)" aide="Affichée au client. Mettez votre vraie estimation.">
            <Input id="n-proba" type="number" inputMode="numeric" min="1" max="99" value={f.proba} onChange={(e) => change({ proba: e.target.value })} required />
          </Champ>
          <Interrupteur id="n-publie" label="Visible par les clients" checked={f.publie} onChange={(publie) => change({ publie })} />
        </Section>
      )}
    </Fenetre>
  )
}
