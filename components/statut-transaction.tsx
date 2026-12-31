"use client"

import { useEffect, useState } from "react"
import { Ban, CheckCircle2, Clock, Loader, TimerOff, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Choix, Fenetre } from "@/components/fenetre"

export const STATUTS = [
  { value: "accept", label: "Accepté", icone: CheckCircle2, couleur: "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  { value: "pending", label: "En attente", icone: Clock, couleur: "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  { value: "init_payment", label: "En cours", icone: Loader, couleur: "border-sky-500/30 bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  { value: "error", label: "Erreur", icone: XCircle, couleur: "border-rose-500/30 bg-rose-500/15 text-rose-600 dark:text-rose-400" },
  { value: "timeouf", label: "Expiré", icone: TimerOff, couleur: "border-border bg-muted text-muted-foreground" },
  { value: "annuler", label: "Annulé", icone: Ban, couleur: "border-border bg-muted text-muted-foreground" },
]

const trouver = (statut?: string | null) => STATUTS.find((s) => s.value === (statut === "timeout" ? "timeouf" : statut))

export function BadgeStatut({ statut, texte }: { statut?: string | null; texte?: string }) {
  const s = trouver(statut)
  return (
    <Badge variant="outline" className={s?.couleur}>
      {texte || s?.label || statut || "—"}
    </Badge>
  )
}

export interface TransactionMin {
  reference: string
  amount: number
  type_trans: string
  status: string
  phone_number?: string | null
}

export const TYPES: Record<string, string> = { deposit: "Dépôt", withdrawal: "Retrait", reward: "Récompense" }
export const fcfa = (n: number | string | null | undefined) => `${new Intl.NumberFormat("fr-FR").format(Number(n) || 0)} F`

export function FenetreStatut({
  open,
  onOpenChange,
  transaction: t,
  occupe,
  onConfirmer,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: TransactionMin | null
  occupe: boolean
  onConfirmer: (statut: string) => void
}) {
  const [statut, setStatut] = useState("")
  useEffect(() => {
    if (open) setStatut("")
  }, [open])
  const choisi = trouver(statut)

  return (
    <Fenetre
      open={open}
      onOpenChange={onOpenChange}
      titre="Changer le statut"
      description="Seul le statut change. Aucun argent n'est envoyé, crédité ou débité."
      onSubmit={() => statut && onConfirmer(statut)}
      occupe={occupe}
      bloque={!statut}
      bouton={choisi ? `Passer à « ${choisi.label} »` : "Choisir un statut"}
      petite
    >
      {t && (
        <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4">
          <div className="min-w-0">
            <p className="text-lg font-semibold">{fcfa(t.amount)}</p>
            <p className="truncate text-xs text-muted-foreground">
              {[TYPES[t.type_trans] || t.type_trans, t.phone_number, t.reference].filter(Boolean).join(" · ")}
            </p>
          </div>
          <BadgeStatut statut={t.status} />
        </div>
      )}
      <Choix
        titre="Nouveau statut"
        colonnes="grid-cols-2"
        value={statut}
        onChange={setStatut}
        options={STATUTS.map((s) => ({ ...s, bloque: s === trouver(t?.status), aide: s === trouver(t?.status) ? "Statut actuel" : undefined }))}
      />
    </Fenetre>
  )
}
