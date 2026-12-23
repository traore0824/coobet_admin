"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Copy, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import api from "@/lib/axios"
import { setAuthTokens } from "@/lib/auth"

type Step = "loading" | "setup" | "backup" | "password"

function errorMessage(error: any, fallback: string) {
  const data = error?.response?.data
  if (data?.password?.[0]) return data.password[0]
  return data?.details || data?.detail || data?.message || fallback
}

/**
 * Sécurité admin obligatoire, en 3 étapes :
 * 1. activer la double authentification (Google Authenticator) ;
 * 2. noter les codes de secours ;
 * 3. choisir un nouveau mot de passe (toutes les autres sessions sont coupées).
 */
export default function TwoFactorSetupPage() {
  const [step, setStep] = useState<Step>("loading")
  const [qr, setQr] = useState("")
  const [secret, setSecret] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [mustChangePassword, setMustChangePassword] = useState(false)
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const status = (await api.get("/auth/totp/status")).data
        if (status?.totp_enabled || status?.totp_required === false) {
          if (status?.must_change_password) {
            setStep("password")
            return
          }
          window.location.href = "/dashboard"
          return
        }
        const data = (await api.post("/auth/totp/setup")).data
        setQr(data.qr_code)
        setSecret(data.secret)
        setStep("setup")
      } catch (e) {
        setError(errorMessage(e, "Impossible de préparer la double authentification."))
        setStep("setup")
      }
    })()
  }, [])

  const verify = async () => {
    setBusy(true)
    setError("")
    try {
      const data = (await api.post("/auth/totp/verify-setup", { totp_code: code.trim() })).data
      // Nouveaux tokens : ils portent la preuve du 2FA.
      setAuthTokens({ access: data.access, refresh: data.refresh })
      setBackupCodes(data.backup_codes || [])
      setMustChangePassword(!!data.password_change_required)
      setStep("backup")
    } catch (e) {
      setError(errorMessage(e, "Code invalide."))
      setCode("")
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async () => {
    setError("")
    if (newPassword.length < 8) {
      setError("Le nouveau mot de passe doit contenir au moins 8 caractères.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.")
      return
    }
    setBusy(true)
    try {
      const data = (
        await api.post("/auth/change_password", {
          old_password: oldPassword,
          new_password: newPassword,
          confirm_new_password: confirmPassword,
        })
      ).data
      // Toutes les sessions sont coupées : on garde la nouvelle pour cet appareil.
      setAuthTokens({ access: data.access, refresh: data.refresh })
      window.location.href = "/dashboard"
    } catch (e) {
      const message = errorMessage(e, "Impossible de changer le mot de passe.")
      setError(message === "OLD_PASSWORD_IS_INCORRECT" ? "Mot de passe actuel incorrect : c'est celui avec lequel vous venez de vous connecter. Affichez-le pour vérifier les majuscules." : message)
    } finally {
      setBusy(false)
    }
  }

  const title =
    step === "password" ? "Choisissez un nouveau mot de passe" : "Activez la double authentification"

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border/50 bg-card/50 p-8 shadow-2xl backdrop-blur-sm">
        <div className="mb-6 space-y-2 text-center">
          {step === "password" ? (
            <KeyRound className="mx-auto h-10 w-10 text-primary" />
          ) : (
            <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          )}
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">
            {step === "password"
              ? "Obligatoire après l'activation du 2FA. Toutes vos autres sessions seront déconnectées."
              : "Obligatoire pour les administrateurs : un code de votre téléphone sera demandé à chaque connexion."}
          </p>
        </div>

        {step === "loading" && (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {step === "backup" && (
          <div className="space-y-4">
            <p className="flex items-center gap-2 font-semibold text-emerald-600">
              <CheckCircle2 className="h-5 w-5" /> Double authentification activée.
            </p>
            <p className="text-sm text-muted-foreground">
              Gardez ces codes de secours en lieu sûr : chacun permet une seule connexion si vous perdez votre
              téléphone. Ils ne seront plus affichés.
            </p>
            <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/40 p-3 font-mono text-sm">
              {backupCodes.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                navigator.clipboard?.writeText(backupCodes.join("\n")).then(() => setCopied(true))
              }}
            >
              <Copy className="mr-2 h-4 w-4" /> {copied ? "Copiés" : "Copier les codes"}
            </Button>
            <Button
              className="w-full"
              onClick={() => {
                setError("")
                if (mustChangePassword) setStep("password")
                else window.location.href = "/dashboard"
              }}
            >
              {mustChangePassword ? "Continuer : nouveau mot de passe" : "Continuer vers le dashboard"}
            </Button>
          </div>
        )}

        {step === "password" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              changePassword()
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="old-password">Mot de passe actuel</Label>
              <Input
                id="old-password"
                type={showPasswords ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="current-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type={showPasswords ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirmer le nouveau mot de passe</Label>
              <Input
                id="confirm-password"
                type={showPasswords ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="flex items-center gap-2 text-sm font-medium text-primary"
            >
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPasswords ? "Masquer les mots de passe" : "Afficher les mots de passe"}
            </button>
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Changer le mot de passe"}
            </Button>
          </form>
        )}

        {step === "setup" && (
          <div className="space-y-5">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Installez Google Authenticator (ou une application équivalente).</li>
              <li>Scannez ce QR code avec l&apos;application.</li>
              <li>Saisissez le code à 6 chiffres affiché.</li>
            </ol>
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="QR code 2FA" className="mx-auto h-48 w-48 rounded-lg border bg-white p-2" />
            ) : null}
            {secret ? (
              <p className="break-all text-center text-xs text-muted-foreground">
                Clé manuelle : <span className="font-mono">{secret}</span>
              </p>
            ) : null}
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (code.trim().length === 6) verify()
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="totp-setup-code">Code à 6 chiffres</Label>
                <Input
                  id="totp-setup-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className="h-12 text-center font-mono text-lg tracking-[0.4em]"
                />
              </div>
              {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
              <Button type="submit" className="h-11 w-full" disabled={busy || code.trim().length !== 6}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Activer"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
