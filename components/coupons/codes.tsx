"use client"

import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { useCoupons, useDeleteCoupon, type Coupon } from "@/hooks/useCoupons"
import { usePlatforms } from "@/hooks/usePlatforms"
import { usePageFiltree } from "@/hooks/usePageFiltree"
import { enListe } from "@/lib/liste"
import { Confirmer } from "@/components/confirmer"
import { CouponDialog } from "@/components/coupon-dialog"
import { EtatListe, Filtre, Recherche } from "@/components/filtres"
import { PaginationListe } from "@/components/pagination-liste"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TAILLE = 20

export function CodesCoupon() {
  const [filtres, setFiltres] = useState<{ search?: string; bet_app?: string }>({})
  const [page, setPage] = usePageFiltree(filtres)
  const { data, isLoading, isError, isPlaceholderData } = useCoupons({ ...filtres, page, page_size: TAILLE })
  const plateformes = enListe(usePlatforms({}).data)
  const supprimer = useDeleteCoupon()
  const [ouvert, setOuvert] = useState(false)
  const [edite, setEdite] = useState<Coupon | undefined>()
  const [aSupprimer, setASupprimer] = useState<Coupon | null>(null)

  const ouvrir = (c?: Coupon) => {
    setEdite(c)
    setOuvert(true)
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto]">
        <Recherche value={filtres.search ?? ""} onChange={(v) => setFiltres((f) => ({ ...f, search: v || undefined }))} placeholder="Code coupon" />
        <Filtre
          label="Plateforme"
          tous="Tous les sites"
          value={filtres.bet_app}
          onChange={(bet_app) => setFiltres((f) => ({ ...f, bet_app }))}
          options={plateformes.map((p) => ({ value: p.id, label: p.name }))}
        />
        <Button onClick={() => ouvrir()}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter un code
        </Button>
      </div>

      <EtatListe chargement={isLoading} erreur={isError} vide={!data?.results.length} texteVide="Aucun code coupon pour ces filtres">
        <ul className={cn("divide-y rounded-lg border bg-card", isPlaceholderData && "opacity-60")}>
          {data?.results.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono font-semibold">{c.code}</p>
                <p className="text-xs text-muted-foreground">
                  {c.bet_app_details?.name ?? "—"} · {new Date(c.created_at).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Modifier" onClick={() => ouvrir(c)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Supprimer" onClick={() => setASupprimer(c)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
        <PaginationListe page={page} taille={TAILLE} total={data?.count ?? 0} onPage={setPage} />
      </EtatListe>

      <CouponDialog open={ouvert} onOpenChange={setOuvert} coupon={edite ?? null} />
      <Confirmer
        open={Boolean(aSupprimer)}
        onClose={() => setASupprimer(null)}
        titre="Supprimer ce code ?"
        bouton="Supprimer"
        danger
        onConfirmer={() => aSupprimer && supprimer.mutate(aSupprimer.id)}
      >
        Le code {aSupprimer?.code} ne sera plus visible par les clients.
      </Confirmer>
    </div>
  )
}
