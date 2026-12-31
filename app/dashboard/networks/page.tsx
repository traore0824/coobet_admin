"use client"

import { useMemo, useState } from "react"
import { Hash, Link2, Pencil, Plus, Store, Trash2, TriangleAlert } from "lucide-react"
import { useDeleteNetwork, useNetworks, type Network } from "@/hooks/useNetworks"
import { enListe } from "@/lib/liste"
import { Confirmer } from "@/components/confirmer"
import { EntetePage } from "@/components/entete-page"
import { EtatListe, Filtre, Recherche } from "@/components/filtres"
import { NetworkDialog } from "@/components/network-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const MODES = {
  link: { label: "Par lien", icone: Link2 },
  agent: { label: "Agent ou marchand", icone: Store },
  ussd: { label: "Code USSD", icone: Hash },
}

const ETATS: Record<string, { label: string; garde: (n: Network) => boolean }> = {
  depot: { label: "Dépôts ouverts", garde: (n) => n.active_for_deposit },
  retrait: { label: "Retraits ouverts", garde: (n) => n.active_for_with },
  ferme: { label: "Tout fermé", garde: (n) => !n.active_for_deposit && !n.active_for_with },
}

const pays = (n: Network) => (n.country_code || "").toUpperCase()

function recharge(n: Network) {
  if (n.credit_mode === "received" && n.deposit_api === "superpro") return "Le montant reçu"
  if (n.fee_slice_enabled) return "Montant choisi, frais selon le montant à notre charge"
  if (n.reduce_fee) return `Montant choisi, ${Number(n.fee_payin).toLocaleString("fr-FR")} % de frais à notre charge`
  return "Le montant choisi"
}

/** Réglage qui empêche les clients de payer. */
function probleme(n: Network) {
  if (!n.active_for_deposit) return null
  if (n.payment_mode === "link" && !n.payment_link) return "Lien de paiement manquant : les clients ne peuvent pas payer."
  if (n.payment_mode === "ussd" && !n.ussd_code && n.deposit_api !== "autopayer") return "Code USSD manquant : les clients ne peuvent pas payer."
  return null
}

export default function NetworksPage() {
  const { data, isLoading, isError } = useNetworks()
  const reseaux = enListe<Network>(data)
  const supprimer = useDeleteNetwork()
  const [recherche, setRecherche] = useState("")
  const [codePays, setCodePays] = useState<string | undefined>()
  const [etat, setEtat] = useState<string | undefined>()
  const [ouvert, setOuvert] = useState(false)
  const [edite, setEdite] = useState<Network | undefined>()
  const [aSupprimer, setASupprimer] = useState<Network | null>(null)

  const listePays = useMemo(() => [...new Set(reseaux.map(pays).filter(Boolean))].sort(), [reseaux])
  const mot = recherche.trim().toLowerCase()
  const visibles = reseaux.filter(
    (n) =>
      (!mot || `${n.public_name} ${n.name}`.toLowerCase().includes(mot)) &&
      (!codePays || pays(n) === codePays) &&
      (!etat || ETATS[etat].garde(n)),
  )

  const ouvrir = (n?: Network) => {
    setEdite(n)
    setOuvert(true)
  }

  return (
    <div className="space-y-6">
      <EntetePage titre="Réseaux" sousTitre="Moyens de paiement des clients">
        <Button onClick={() => ouvrir()}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </EntetePage>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_180px_200px]">
        <div className="col-span-2 sm:col-span-1">
          <Recherche value={recherche} onChange={setRecherche} placeholder="Nom du réseau" />
        </div>
        <Filtre label="Pays" tous="Tous les pays" value={codePays} onChange={setCodePays} options={listePays.map((p) => ({ value: p, label: p }))} />
        <Filtre
          label="Statut"
          tous="Tous les statuts"
          value={etat}
          onChange={setEtat}
          options={Object.entries(ETATS).map(([value, e]) => ({ value, label: e.label }))}
        />
      </div>

      <EtatListe chargement={isLoading} erreur={isError} vide={!visibles.length} texteVide={reseaux.length ? "Aucun réseau pour ces filtres" : "Aucun réseau. Ajoutez le premier."}>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibles.map((n) => {
            const mode = MODES[n.payment_mode]
            const Icone = mode?.icone
            const alerte = probleme(n)
            return (
              <li key={n.id} className="flex flex-col gap-4 rounded-lg border bg-card p-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {n.image ? <img src={n.image} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover" /> : <span className="h-11 w-11 shrink-0 rounded-md bg-muted" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{n.public_name || n.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pays(n)} · +{n.indication}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={n.active_for_deposit ? "default" : "secondary"}>{n.active_for_deposit ? "Dépôts ouverts" : "Dépôts fermés"}</Badge>
                  <Badge variant={n.active_for_with ? "default" : "secondary"}>{n.active_for_with ? "Retraits ouverts" : "Retraits fermés"}</Badge>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Le client paie</dt>
                    <dd className="flex items-center gap-1.5 font-medium">
                      {Icone && <Icone className="h-4 w-4 shrink-0 text-muted-foreground" />}
                      {mode?.label ?? "Non réglé"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Retraits payés</dt>
                    <dd className="font-medium">{n.manual_processing ? "À la main" : "Automatiquement"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-muted-foreground">On recharge</dt>
                    <dd className="font-medium">{recharge(n)}</dd>
                  </div>
                </dl>
                {alerte && (
                  <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    {alerte}
                  </p>
                )}
                <div className="mt-auto flex gap-2 border-t pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => ouvrir(n)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Modifier
                  </Button>
                  <Button variant="ghost" size="sm" aria-label={`Supprimer ${n.public_name || n.name}`} onClick={() => setASupprimer(n)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </EtatListe>

      <NetworkDialog open={ouvert} onOpenChange={setOuvert} network={edite} />
      <Confirmer
        open={Boolean(aSupprimer)}
        onClose={() => setASupprimer(null)}
        titre={`Supprimer ${aSupprimer?.public_name ?? ""} ?`}
        bouton="Supprimer"
        danger
        onConfirmer={() => aSupprimer && supprimer.mutate(aSupprimer.id)}
      >
        Le réseau et ce qui lui est rattaché seront effacés définitivement. Pour le cacher seulement, modifiez-le et fermez les dépôts et les retraits.
      </Confirmer>
    </div>
  )
}
