"use client"

import type React from "react"
import { Copy } from "lucide-react"
import { toast } from "react-hot-toast"
import { ArrowDownLeft, ArrowUpRight, Gift } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BadgeStatut, fcfa, TYPES, type TransactionMin } from "@/components/statut-transaction"
import { cn } from "@/lib/utils"

interface Ligne extends TransactionMin {
  id: number
  user_app_id?: string | null
  app_details?: { name: string } | null
  network?: number | null
  source?: string | null
  created_at: string
  message?: string | null
  error_message?: string | null
  manual_review?: boolean
}

const quand = (d: string) =>
  new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" })

function Copiable({ valeur, className }: { valeur?: string | null; className?: string }) {
  if (!valeur) return <span className="text-muted-foreground">—</span>
  return (
    <button
      type="button"
      title="Copier"
      onClick={() => navigator.clipboard.writeText(valeur).then(() => toast.success("Copié"), () => toast.error("Copie impossible"))}
      className={cn("inline-flex max-w-full items-center gap-1.5 text-left hover:text-primary", className)}
    >
      <span className="truncate">{valeur}</span>
      <Copy className="h-3 w-3 shrink-0 text-muted-foreground" />
    </button>
  )
}

function IconeType({ type }: { type: string }) {
  const Icone = type === "deposit" ? ArrowDownLeft : type === "withdrawal" ? ArrowUpRight : Gift
  return (
    <span
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
        type === "deposit" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-orange-500/15 text-orange-600 dark:text-orange-400",
      )}
    >
      <Icone className="h-5 w-5" />
    </span>
  )
}

/** Cartes sur téléphone, tableau sur ordinateur. */
export function ListeTransactions<T extends Ligne>({
  transactions,
  nomReseau,
  actions,
}: {
  transactions: T[]
  nomReseau: (id: number | null | undefined) => string
  actions: (t: T) => React.ReactNode
}) {
  const statut = (t: T) => <BadgeStatut statut={t.status} texte={t.status === "pending" && t.manual_review ? "À traiter" : undefined} />

  return (
    <>
      <ul className="space-y-3 lg:hidden">
        {transactions.map((t) => (
          <li key={t.id} className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex items-start gap-3">
              <IconeType type={t.type_trans} />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold leading-tight">{fcfa(t.amount)}</p>
                <p className="text-xs text-muted-foreground">
                  {TYPES[t.type_trans] || t.type_trans} · {quand(t.created_at)}
                </p>
              </div>
              {statut(t)}
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[
                [t.app_details?.name || "ID joueur", <Copiable key="i" valeur={t.user_app_id} />],
                [nomReseau(t.network), <Copiable key="p" valeur={t.phone_number} />],
              ].map(([label, valeur], i) => (
                <div key={i} className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{valeur}</dd>
                </div>
              ))}
              <div className="col-span-2 min-w-0">
                <dt className="text-xs text-muted-foreground">Référence</dt>
                <dd>
                  <Copiable valeur={t.reference} className="font-mono text-xs" />
                </dd>
              </div>
            </dl>
            {(t.message || t.error_message) && (
              <p className="line-clamp-2 break-words text-xs text-muted-foreground">{t.message || t.error_message}</p>
            )}
            <div className="flex items-center justify-end gap-2 border-t pt-3">{actions(t)}</div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-lg border lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              {["Date", "Type", "Montant", "Joueur", "Téléphone", "Statut", "Source", "Référence"].map((c) => (
                <TableHead key={c}>{c}</TableHead>
              ))}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{quand(t.created_at)}</TableCell>
                <TableCell>{TYPES[t.type_trans] || t.type_trans}</TableCell>
                <TableCell className="whitespace-nowrap font-semibold">{fcfa(t.amount)}</TableCell>
                <TableCell>
                  <Copiable valeur={t.user_app_id} />
                  <p className="text-xs text-muted-foreground">{t.app_details?.name || "—"}</p>
                </TableCell>
                <TableCell>
                  <Copiable valeur={t.phone_number} />
                  <p className="text-xs text-muted-foreground">{nomReseau(t.network)}</p>
                </TableCell>
                <TableCell title={t.message || t.error_message || undefined}>{statut(t)}</TableCell>
                <TableCell>{t.source ? <Badge variant="outline">{t.source}</Badge> : "—"}</TableCell>
                <TableCell>
                  <Copiable valeur={t.reference} className="font-mono text-xs" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">{actions(t)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
