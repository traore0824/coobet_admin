"use client"

import { useState } from "react"
import { Loader2, Pencil, Plus, RefreshCw } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import {
  useChangeTransactionStatus,
  useCheckTransactionStatus,
  useTransactions,
  type ChangeTransactionStatusInput,
  type Transaction,
} from "@/hooks/useTransactions"
import { useNetworks } from "@/hooks/useNetworks"
import { usePlatforms } from "@/hooks/usePlatforms"
import { usePageFiltree } from "@/hooks/usePageFiltree"
import { enListe } from "@/lib/liste"
import { EntetePage } from "@/components/entete-page"
import { EtatListe, Filtre, Recherche } from "@/components/filtres"
import { FiltrePeriode, useFiltrePeriode } from "@/components/filtre-periode"
import { ListeTransactions } from "@/components/liste-transactions"
import { PaginationListe } from "@/components/pagination-liste"
import { FenetreStatut, STATUTS } from "@/components/statut-transaction"
import { CreateTransactionDialog } from "@/components/create-transaction-dialog"
import { Button } from "@/components/ui/button"
import { ResultatVerification } from "@/components/resultat-verification"
import { cn } from "@/lib/utils"

const TAILLE = 20

export default function TransactionsPage() {
  const periode = useFiltrePeriode()
  const [filtres, setFiltres] = useState<{ search?: string; type_trans?: "deposit" | "withdrawal"; status?: string; source?: "web" | "mobile"; network?: number; app?: string }>({})
  const change = (c: Partial<typeof filtres>) => setFiltres((avant) => ({ ...avant, ...c }))
  const [page, setPage] = usePageFiltree({ ...filtres, ...periode.dates })

  const { data, isLoading, isError, isPlaceholderData } = useTransactions({ ...filtres, ...periode.dates, page, page_size: TAILLE })
  const reseaux = enListe(useNetworks().data)
  const plateformes = enListe(usePlatforms({}).data)

  const [creer, setCreer] = useState(false)
  const [choisie, setChoisie] = useState<Transaction | null>(null)
  const [statutOuvert, setStatutOuvert] = useState(false)
  const [reponse, setReponse] = useState<Record<string, unknown> | null>(null)
  const changerStatut = useChangeTransactionStatus()
  const verifier = useCheckTransactionStatus()
  const queryClient = useQueryClient()

  return (
    <div className="space-y-6">
      <EntetePage titre="Transactions" sousTitre={`${new Intl.NumberFormat("fr-FR").format(data?.count ?? 0)} pour ces filtres`}>
        <Button onClick={() => setCreer(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Créer
        </Button>
      </EntetePage>

      <div className="space-y-3">
        <FiltrePeriode f={periode} />
        <Recherche value={filtres.search ?? ""} onChange={(v) => change({ search: v || undefined })} placeholder="Référence, téléphone, ID joueur, email" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Filtre
            label="Type"
            tous="Tous les types"
            value={filtres.type_trans}
            onChange={(v) => change({ type_trans: v as "deposit" | "withdrawal" | undefined })}
            options={[
              { value: "deposit", label: "Dépôt" },
              { value: "withdrawal", label: "Retrait" },
            ]}
          />
          <Filtre label="Statut" tous="Tous les statuts" value={filtres.status} onChange={(status) => change({ status })} options={STATUTS} />
          <Filtre
            label="Réseau"
            tous="Tous les réseaux"
            value={filtres.network?.toString()}
            onChange={(v) => change({ network: v ? Number(v) : undefined })}
            options={reseaux.map((r) => ({ value: String(r.id), label: r.public_name }))}
          />
          <Filtre
            label="Plateforme"
            tous="Tous les sites"
            value={filtres.app}
            onChange={(app) => change({ app })}
            options={plateformes.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Filtre
            label="Source"
            tous="Web et mobile"
            value={filtres.source}
            onChange={(v) => change({ source: v as "web" | "mobile" | undefined })}
            options={[
              { value: "web", label: "Web" },
              { value: "mobile", label: "Mobile" },
            ]}
          />
        </div>
      </div>

      <EtatListe chargement={isLoading} erreur={isError} vide={!data?.results.length} texteVide="Aucune transaction pour ces filtres">
        <div className={cn(isPlaceholderData && "opacity-60")}>
          <ListeTransactions
            transactions={data?.results ?? []}
            nomReseau={(id) => reseaux.find((r) => r.id === id)?.public_name ?? "Téléphone"}
            actions={(t) => (
              <>
                {["pending", "init_payment", "error"].includes(t.status) && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={verifier.isPending}
                    onClick={() =>
                      verifier.mutate(t.reference, {
                        onSuccess: (r) => {
                          setReponse(r.data ?? {})
                          queryClient.invalidateQueries({ queryKey: ["transactions"] })
                        },
                      })
                    }
                  >
                    {verifier.isPending && verifier.variables === t.reference ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="mr-1.5 h-4 w-4" />
                    )}
                    Vérifier
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setChoisie(t)
                    setStatutOuvert(true)
                  }}
                >
                  <Pencil className="mr-1.5 h-4 w-4" />
                  Statut
                </Button>
              </>
            )}
          />
          <PaginationListe page={page} taille={TAILLE} total={data?.count ?? 0} onPage={setPage} />
        </div>
      </EtatListe>

      <CreateTransactionDialog open={creer} onOpenChange={setCreer} />
      <FenetreStatut
        open={statutOuvert}
        onOpenChange={setStatutOuvert}
        transaction={choisie}
        occupe={changerStatut.isPending}
        onConfirmer={(status) =>
          choisie &&
          changerStatut.mutate(
            { reference: choisie.reference, status: status as ChangeTransactionStatusInput["status"] },
            { onSuccess: () => setStatutOuvert(false) },
          )
        }
      />
      <ResultatVerification reponse={reponse} onClose={() => setReponse(null)} />
    </div>
  )
}
