"use client"

import { useEffect, useState } from "react"
import { useWhatsappBot, useWhatsappBotActions } from "@/hooks/useWhatsappBot"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Loader2, MessageCircle, QrCode, Unplug, Trash2 } from "lucide-react"

const LABELS: Record<string, { text: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  open: { text: "Connecté", variant: "default" },
  connecting: { text: "En attente du scan", variant: "outline" },
  close: { text: "Déconnecté", variant: "secondary" },
  missing: { text: "Aucun compte", variant: "secondary" },
  unconfigured: { text: "Serveur non configuré", variant: "destructive" },
}

export default function WhatsappBotPage() {
  const { data, isLoading } = useWhatsappBot()
  const { connect, disconnect, remove } = useWhatsappBotActions()
  const [qr, setQr] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<"disconnect" | "delete" | null>(null)

  // Keep last QR from connect; drop it once Evolution says open/missing.
  useEffect(() => {
    if (connect.data?.qr?.base64) {
      setQr(connect.data.qr.base64)
    }
  }, [connect.data])

  useEffect(() => {
    if (!data) return
    if (data.status === "open" || data.status === "missing") {
      setQr(null)
    }
  }, [data])

  const status = data?.status ?? "missing"
  const label = LABELS[status] ?? LABELS.missing
  const busy = connect.isPending || disconnect.isPending || remove.isPending
  const showQr = qr && status !== "open"

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          WhatsApp Bot
        </h2>
        <p className="text-muted-foreground mt-2">
          Connecte le numéro TrovaBet en scannant un QR. Pas de session ID à copier.
        </p>
      </div>

      {isLoading && !data ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Compte
              </CardTitle>
              <CardDescription>Une seule ligne WhatsApp (Evolution / Baileys)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Statut</span>
                <Badge variant={label.variant}>{label.text}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Instance</span>
                <span className="text-sm font-medium">{data?.instance || "trovabet"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Numéro</span>
                <span className="text-sm font-medium">{data?.number || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Nom du profil</span>
                <span className="text-sm font-medium">{data?.profile_name || "—"}</span>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Button
                  onClick={() => connect.mutate()}
                  disabled={busy || status === "open" || status === "unconfigured"}
                >
                  {connect.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <QrCode className="mr-2 h-4 w-4" />
                  )}
                  {status === "connecting" ? "Nouveau QR" : "Connecter"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setConfirm("disconnect")}
                  disabled={busy || status !== "open"}
                >
                  <Unplug className="mr-2 h-4 w-4" />
                  Déconnecter
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setConfirm("delete")}
                  disabled={busy || status === "missing" || status === "unconfigured"}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer le compte
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>QR de connexion</CardTitle>
              <CardDescription>
                WhatsApp → Paramètres → Appareils liés → Lier un appareil
              </CardDescription>
            </CardHeader>
            <CardContent>
              {status === "open" ? (
                <p className="text-sm text-muted-foreground">
                  Le bot est lié. Tu peux envoyer et recevoir des messages sur ce numéro.
                </p>
              ) : showQr ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={qr}
                    alt="QR WhatsApp"
                    className="w-64 h-64 rounded-xl bg-white p-2"
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    Si WhatsApp affiche « Couldn&apos;t link device », attends que le QR se
                    renouvelle puis scanne le nouveau.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Clique sur Connecter pour afficher le QR.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "delete" ? "Supprimer le compte WhatsApp ?" : "Déconnecter WhatsApp ?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "delete"
                ? "La session Evolution sera effacée. Il faudra scanner un nouveau QR pour reconnecter."
                : "Le numéro restera enregistré côté Evolution, mais il ne sera plus lié. Tu pourras reconnecter avec un QR."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className={confirm === "delete" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
              disabled={busy}
              onClick={(e) => {
                e.preventDefault()
                if (confirm === "delete") {
                  remove.mutate(undefined, { onSettled: () => setConfirm(null) })
                } else {
                  disconnect.mutate(undefined, { onSettled: () => setConfirm(null) })
                }
              }}
            >
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {confirm === "delete" ? "Supprimer" : "Déconnecter"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
