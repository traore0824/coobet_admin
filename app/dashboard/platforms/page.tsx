"use client"

import { useState } from "react"
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react"
import { useDeletePlatform, usePlatforms, type Platform } from "@/hooks/usePlatforms"
import { enListe } from "@/lib/liste"
import { Confirmer } from "@/components/confirmer"
import { EntetePage } from "@/components/entete-page"
import { EtatListe, Filtre, Recherche } from "@/components/filtres"
import { PlatformDialog } from "@/components/platform-dialog"
import { fcfa } from "@/components/statut-transaction"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function PlatformsPage() {
  const [filtres, setFiltres] = useState<{ search?: string; enable?: boolean }>({})
  const { data, isLoading, isError, isPlaceholderData } = usePlatforms(filtres)
  const plateformes = enListe(data)
  const supprimer = useDeletePlatform()
  const [ouvert, setOuvert] = useState(false)
  const [editee, setEditee] = useState<Platform | undefined>()
  const [aSupprimer, setASupprimer] = useState<Platform | null>(null)

  const ouvrir = (p?: Platform) => {
    setEditee(p)
    setOuvert(true)
  }

  return (
    <div className="space-y-6">
      <EntetePage titre="Plateformes" sousTitre="Sites de paris proposés aux clients">
        <Button onClick={() => ouvrir()}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </EntetePage>

      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <Recherche value={filtres.search ?? ""} onChange={(v) => setFiltres((f) => ({ ...f, search: v || undefined }))} placeholder="Nom de la plateforme" />
        <Filtre
          label="Statut"
          tous="Tous les statuts"
          value={filtres.enable === undefined ? undefined : String(filtres.enable)}
          onChange={(v) => setFiltres((f) => ({ ...f, enable: v === undefined ? undefined : v === "true" }))}
          options={[
            { value: "true", label: "Affichées" },
            { value: "false", label: "Masquées" },
          ]}
        />
      </div>

      <EtatListe chargement={isLoading} erreur={isError} vide={!plateformes.length} texteVide="Aucune plateforme pour ces filtres">
        <ul className={cn("grid gap-3 md:grid-cols-2 xl:grid-cols-3", isPlaceholderData && "opacity-60")}>
          {plateformes.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-lg border bg-card p-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.image ? <img src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover" /> : <span className="h-11 w-11 shrink-0 rounded-md bg-muted" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  {(p.street || p.city) && (
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {[p.street, p.city].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
                <Badge variant={p.enable ? "default" : "secondary"}>{p.enable ? "Affichée" : "Masquée"}</Badge>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Dépôts</dt>
                  <dd className="font-medium">{p.active_for_deposit ? `${fcfa(p.minimun_deposit)} à ${fcfa(p.max_deposit)}` : "Fermés"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Retraits</dt>
                  <dd className="font-medium">{p.active_for_with ? `Dès ${fcfa(p.minimun_with)}` : "Fermés"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Commissions</dt>
                  <dd className="font-medium">
                    {Number(p.deposit_commission_percent ?? 0)} % sur les dépôts, {Number(p.withdrawal_commission_percent ?? 0)} % sur les retraits
                  </dd>
                </div>
              </dl>
              <div className="mt-auto flex gap-2 border-t pt-3">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => ouvrir(p)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
                <Button variant="ghost" size="sm" aria-label={`Supprimer ${p.name}`} onClick={() => setASupprimer(p)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </EtatListe>

      <PlatformDialog open={ouvert} onOpenChange={setOuvert} platform={editee} />
      <Confirmer
        open={Boolean(aSupprimer)}
        onClose={() => setASupprimer(null)}
        titre={`Supprimer ${aSupprimer?.name ?? ""} ?`}
        bouton="Supprimer"
        danger
        onConfirmer={() => aSupprimer && supprimer.mutate(aSupprimer.id)}
      >
        La plateforme et ce qui lui est rattaché seront effacés définitivement. Pour la cacher seulement, modifiez-la et choisissez « Masquée ».
      </Confirmer>
    </div>
  )
}
