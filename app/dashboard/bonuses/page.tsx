"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { useBonuses } from "@/hooks/useBonuses"
import { usePageFiltree } from "@/hooks/usePageFiltree"
import { EntetePage } from "@/components/entete-page"
import { EtatListe, Recherche } from "@/components/filtres"
import { PaginationListe } from "@/components/pagination-liste"
import { ReglesBonus } from "@/components/regles-bonus"
import { fcfa } from "@/components/statut-transaction"
import { CreateBonusDialog } from "@/components/create-bonus-dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TAILLE = 20

export default function BonusesPage() {
  const [search, setSearch] = useState("")
  const [page, setPage] = usePageFiltree({ search })
  const { data, isLoading, isError, isPlaceholderData } = useBonuses({ search: search || undefined, page, page_size: TAILLE })
  const [creer, setCreer] = useState(false)

  return (
    <div className="space-y-6">
      <EntetePage titre="Bonus" sousTitre="Règles et bonus donnés aux clients">
        <Button onClick={() => setCreer(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Donner un bonus
        </Button>
      </EntetePage>

      <ReglesBonus />

      <div className="space-y-4">
        <Recherche value={search} onChange={setSearch} placeholder="Client, email, téléphone ou raison" />
        <EtatListe chargement={isLoading} erreur={isError} vide={!data?.results.length} texteVide="Aucun bonus trouvé">
          <ul className={cn("divide-y rounded-lg border bg-card", isPlaceholderData && "opacity-60")}>
            {data?.results.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{`${b.user?.first_name ?? ""} ${b.user?.last_name ?? ""}`.trim() || b.user?.email || "Client"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {b.reason_bonus} · {new Date(b.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <p className="shrink-0 font-semibold tabular-nums">{fcfa(b.amount)}</p>
              </li>
            ))}
          </ul>
          <PaginationListe page={page} taille={TAILLE} total={data?.count ?? 0} onPage={setPage} />
        </EtatListe>
      </div>
      <CreateBonusDialog open={creer} onOpenChange={setCreer} />
    </div>
  )
}
