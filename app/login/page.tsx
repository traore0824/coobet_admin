"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useLogin } from "@/hooks/useAuth"
import { isAuthenticated } from "@/lib/auth"
import { CONFIG } from "@/lib/config"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  // 2FA : 2e étape de connexion (code de l'application d'authentification).
  const [totpStep, setTotpStep] = useState(false)
  const [totpCode, setTotpCode] = useState("")
  const login = useLogin()
  const router = useRouter()

  // Session déjà ouverte : droit au tableau de bord
  useEffect(() => {
    if (isAuthenticated()) router.replace("/dashboard")
  }, [router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    login.mutate(
      {
        email_or_phone: emailOrPhone,
        password,
        ...(totpStep && totpCode.trim() ? { totp_code: totpCode.trim() } : {}),
      },
      {
        onError: (error: any) => {
          const code = error?.response?.data?.code
          if (code === "totp_required" || code === "totp_invalid") {
            setTotpStep(true)
            if (code === "totp_invalid") setTotpCode("")
          }
        },
      },
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">{CONFIG.APP_NAME}</CardTitle>
          <CardDescription className="text-center">Saisissez vos identifiants pour accéder au tableau de bord</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email_or_phone">Email ou Téléphone</Label>
              <Input
                id="email_or_phone"
                type="text"
                placeholder="john.doe@example.com ou 2250700000003"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                required
                disabled={login.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Saisissez votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={login.isPending}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                  disabled={login.isPending}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            {totpStep && (
              <div className="space-y-2">
                <Label htmlFor="totp_code">Code de double authentification</Label>
                <Input
                  id="totp_code"
                  autoFocus
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\s/g, ""))}
                  required
                  disabled={login.isPending}
                  className="h-12 text-center font-mono text-lg tracking-[0.4em]"
                />
                <p className="text-xs text-muted-foreground">
                  Ouvrez Google Authenticator (ou utilisez un code de secours).
                </p>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
