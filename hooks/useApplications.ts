"use client"

import { useQuery } from "@tanstack/react-query"
import api from "@/lib/axios"
import type { Settings } from "@/hooks/useSettings"

export interface Application {
  nom: string
  pour: string
  version?: string | null
  url: string
}

/** L'admin MobCash en application Android (projet admin-mobile), servie depuis public/apk. */
const appliAdmin = (): Application => ({
  nom: "Admin Coobet",
  pour: "Ce tableau de bord, sur votre téléphone.",
  version: "1.0.0",
  url: `${window.location.origin}/apk/coobet-admin.apk`,
})

async function appliJoueurs(): Promise<Application[]> {
  const { data } = await api.get<Settings>("/mobcash/setting")
  return data.dowload_apk_link
    ? [{ nom: "Coobet", pour: "Pour les joueurs.", url: data.dowload_apk_link }]
    : []
}

export function useApplications() {
  return useQuery({ queryKey: ["applications"], queryFn: async () => [appliAdmin(), ...(await appliJoueurs())] })
}
