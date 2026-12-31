"use client"

import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"
import type { Settings } from "@/hooks/useSettings"
import { CONFIG } from "@/lib/config"

export interface Application {
  nom: string
  pour: string
  version?: string | null
  url: string
}

/** L'admin MobCash en application Android (projet admin-mobile), servie depuis public/apk. */
const appliAdmin = (): Application => ({
  nom: `Admin ${CONFIG.APP_NAME.replace(/\s*Admin$/i, "")}`,
  pour: "Ce tableau de bord, sur votre téléphone.",
  version: "1.0.0",
  url: `${window.location.origin}${CONFIG.ADMIN_APK}`,
})

async function appliJoueurs(): Promise<Application[]> {
  const { data } = await api.get<Settings>("/mobcash/setting")
  return data.dowload_apk_link
    ? [{ nom: CONFIG.APP_NAME.replace(/\s*Admin$/i, ""), pour: "Pour les joueurs.", url: data.dowload_apk_link }]
    : []
}

/** Même liste que la page « Applications » de SUPER PRO (voir rewrites dans next.config.mjs). */
async function listeSuperPro(): Promise<Application[]> {
  const res = await fetch("/liste-applications.json", { cache: "no-store" })
  if (!res.ok) throw new Error(String(res.status))
  return (await res.json()).applications
}

export function useApplications() {
  return useQuery({
    queryKey: ["applications"],
    // SUPER PRO injoignable, ou marque sans SUPER PRO : au moins l'application des joueurs
    queryFn: async () => {
      const liste = await listeSuperPro().catch(appliJoueurs)
      return CONFIG.ADMIN_APK ? [appliAdmin(), ...liste] : liste
    },
  })
}
