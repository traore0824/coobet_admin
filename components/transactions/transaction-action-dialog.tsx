"use client"

import { AlertTriangle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useFinalizeTransaction, useProcessTransaction, type Transaction } from "@/hooks/useTransactions"

/** credit : dépôt payé -> compte de pari crédité. pay : retrait -> le client est payé. refund : retrait débité mais non payé -> argent rendu sur le compte de pari. */
export type TransactionAction = "credit" | "pay" | "refund"

/** La seule action d'argent possible pour cette transaction (aucune si elle est terminée ou déjà en cours de paiement). */
export function moneyAction(t: Transaction): TransactionAction | null {
  if (t.status === "accept") return null
  if (t.type_trans === "deposit") return "credit"
  if (t.type_trans !== "withdrawal") return null
  // validated_at : le site de paris a déjà débité le joueur.
  if (!t.validated_at) return t.status === "pending" || t.status === "error" ? "pay" : null
  return t.status === "error" ? "refund" : null
}

export const ACTION_LABEL: Record<TransactionAction, string> = { credit: "Créditer", pay: "Payer", refund: "Rembourser" }

const TEXT: Record<TransactionAction, { title: string; what: (t: Transaction) => string; warn: string }> = {
  credit: {
    title: "Créditer le compte de pari",
    what: (t) => `${t.amount} FCFA seront ajoutés au compte ${t.app_details?.name ?? ""} ${t.user_app_id ?? ""}.`,
    warn: "Vérifie d'abord que tu as bien reçu l'argent du client. Le paiement n'est pas contrôlé ici.",
  },
  pay: {
    title: "Payer le retrait",
    what: (t) => `Le compte ${t.app_details?.name ?? ""} ${t.user_app_id ?? ""} sera débité, puis ${t.amount} FCFA seront envoyés au ${t.phone_number ?? "client"}.`,
    warn: "Vérifie le numéro et le montant : l'argent peut partir tout de suite.",
  },
  refund: {
    title: "Rembourser sur le compte de pari",
    what: (t) => `${t.amount} FCFA seront rendus au compte ${t.app_details?.name ?? ""} ${t.user_app_id ?? ""}.`,
    warn: "Vérifie d'abord que le client n'a pas reçu l'argent sur son téléphone, sinon il sera payé deux fois.",
  },
}

export function TransactionActionDialog({ action, transaction: t, onClose }: { action: TransactionAction | null; transaction: Transaction | null; onClose: () => void }) {
  const process = useProcessTransaction()
  const refund = useFinalizeTransaction()
  const busy = process.isPending || refund.isPending
  const text = action ? TEXT[action] : null

  const confirm = () => {
    if (!t || !action || busy) return
    if (action === "refund") refund.mutate({ reference: t.reference }, { onSuccess: onClose })
    else process.mutate({ reference: t.reference, type: action }, { onSuccess: onClose })
  }

  return (
    <Dialog open={Boolean(action && t)} onOpenChange={(open) => { if (!open && !busy) onClose() }}>
      <DialogContent>
        {t && text && (
          <>
            <DialogHeader>
              <DialogTitle>{text.title}</DialogTitle>
              <DialogDescription>{text.what(t)}</DialogDescription>
            </DialogHeader>
            <div className="bg-muted p-3 rounded-md text-sm space-y-1">
              <p><strong>Référence :</strong> {t.reference}</p>
              <p><strong>Client :</strong> {t.phone_number || "-"}</p>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-md bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm">
              <AlertTriangle className="h-5 w-5 flex-shrink-0" />
              <p>{text.warn}</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
              <Button onClick={confirm} disabled={busy}>
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {ACTION_LABEL[action!]}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
