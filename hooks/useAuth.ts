"use client"

import { useMutation } from "@tanstack/react-query"
import api from "@/lib/axios"
import { setAuthTokens, setUserData, clearAuthTokens, type LoginResponse } from "@/lib/auth"
import { toast } from "react-hot-toast"
import { useRouter } from "next/navigation"

interface LoginPayload {
  email_or_phone: string
  password: string
  /** Code Google Authenticator (ou code de secours) si le 2FA est activé. */
  totp_code?: string
}

export function useLogin() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (data: LoginPayload) => {
      const res = await api.post<LoginResponse>("/auth/login", data)
      return res.data
    },
    onSuccess: (data) => {
      setAuthTokens({ access: data.access, refresh: data.refresh })
      setUserData(data.data)
      if (data.totp_setup_required || data.password_change_required) {
        // Admin : activation du 2FA puis nouveau mot de passe, avant le dashboard.
        window.location.href = "/two-factor"
        return
      }
      toast.success("Connexion réussie!")
      router.push("/dashboard")
    },
    onError: (error: any) => {
      // Error is already handled by axios interceptor
      console.error("Login error:", error)
    },
  })
}

export function useLogout() {
  const router = useRouter()

  return useMutation({
    mutationFn: async () => {
      const refresh = localStorage.getItem("refresh_token")
      await api.post("/auth/logout", refresh ? { refresh } : undefined)
    },
    onSuccess: () => {
      clearAuthTokens()
      const queryClient = (window as any).__query_client
      if (queryClient) queryClient.clear()
      toast.success("Déconnexion réussie")
      router.push("/login")
      // Force a window reload to be absolutely sure everything is reset
      setTimeout(() => window.location.reload(), 100)
    },
    onError: () => {
      // Even if API call fails, clear tokens locally
      clearAuthTokens()
      const queryClient = (window as any).__query_client
      if (queryClient) queryClient.clear()
      router.push("/login")
      setTimeout(() => window.location.reload(), 100)
    },
  })
}

interface UpdatePasswordPayload {
  old_password: string
  new_password: string
  confirm_new_password: string
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: async (data: UpdatePasswordPayload) => (await api.post("/auth/change_password", data)).data,
    onSuccess: (data: any) => {
      // Le changement coupe toutes les sessions : on garde la nouvelle pour cet appareil.
      if (data?.access && data?.refresh) setAuthTokens({ access: data.access, refresh: data.refresh })
      toast.success("Mot de passe mis à jour avec succès!")
    },
  })
}
