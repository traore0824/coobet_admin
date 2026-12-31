"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const NOMS: Record<string, string> = { status: "Statut", amount: "Montant", message: "Message", reference: "Référence", transref: "Référence", serviceref: "Référence opérateur" }

/** Réponse du service de paiement, telle qu'il la donne. */
export function ResultatVerification({ reponse, onClose }: { reponse: Record<string, unknown> | null; onClose: () => void }) {
  const lignes = Object.entries(reponse ?? {}).filter(([, v]) => v !== null && v !== "" && typeof v !== "object")
  return (
    <Dialog open={Boolean(reponse)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>Réponse du service de paiement</DialogTitle>
          <DialogDescription>{lignes.length ? "Voici ce qu'il a enregistré pour cette transaction." : "Il n'a donné aucune information."}</DialogDescription>
        </DialogHeader>
        <dl className="divide-y rounded-lg border text-sm">
          {lignes.map(([cle, valeur]) => (
            <div key={cle} className="flex justify-between gap-4 p-3">
              <dt className="shrink-0 text-muted-foreground">{NOMS[cle.toLowerCase()] ?? cle}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{String(valeur)}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  )
}
