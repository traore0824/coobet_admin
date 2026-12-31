"use client"

import { useState } from "react"
import { Eye, EyeOff, Loader2, RefreshCw } from "lucide-react"
import { useSetClientPassword, type User } from "@/hooks/useUsers"
import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Mot de passe facile à dicter : sans 0/O ni 1/l/I. */
function randomPassword(length = 8) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"
  return Array.from(crypto.getRandomValues(new Uint32Array(length)), (n) => chars[n % chars.length]).join("")
}

/** Le support donne un nouveau mot de passe à un client (utile s'il n'a pas d'email pour recevoir un code). */
export function ClientPasswordDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(true)
  const { mutate, isPending, isSuccess } = useSetClientPassword()
  const who = user.phone || user.email || user.username

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isSuccess ? "Mot de passe changé" : "Nouveau mot de passe"}</DialogTitle>
          <DialogDescription>
            {isSuccess
              ? `Envoie ce mot de passe à ${who}. Il ne sera plus affiché après.`
              : `Pour le client ${who}. Vérifie que c'est bien lui : il sera déconnecté de ses appareils.`}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (password.length >= 6 && !isPending && !isSuccess) mutate({ userId: user.id, password })
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="client-password">Mot de passe (6 caractères minimum)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="client-password"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                readOnly={isSuccess}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="button" variant="outline" size="icon" onClick={() => setShow(!show)} aria-label={show ? "Masquer" : "Afficher"}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              {isSuccess && <CopyButton value={password} />}
            </div>
            {!isSuccess && (
              <Button type="button" variant="outline" size="sm" onClick={() => { setPassword(randomPassword()); setShow(true) }}>
                <RefreshCw className="h-3 w-3 mr-1" />
                Générer
              </Button>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              {isSuccess ? "Fermer" : "Annuler"}
            </Button>
            {!isSuccess && (
              <Button type="submit" disabled={isPending || password.length < 6}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
                Enregistrer
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
