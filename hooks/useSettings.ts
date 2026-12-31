"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

export interface Settings {
  id: number
  minimum_deposit: string
  minimum_withdrawal: string
  bonus_percent: string
  reward_mini_withdrawal: string
  whatsapp_phone: string | null
  minimum_solde: string | null
  referral_bonus: boolean
  deposit_reward: boolean
  deposit_reward_percent: string
  min_version: string | null
  last_version: string | null
  dowload_apk_link: string | null
  telegram: string | null
  requires_deposit_to_view_coupon: boolean
  minimun_deposit_before_view_coupon: string
  requires_recent_deposit_to_view_coupon: boolean
  coupon_enable: boolean
  allow_all_users_publish_coupons: boolean
  max_coupons_per_day: number
  max_coupons_per_week: number
  /** Absents tant que le serveur de la marque ne connaît pas ces réglages */
  referral_bonus_type?: "percent" | "fixed"
  referral_bonus_fixed?: string
  referral_bonus_limit?: number | null
  moov_marchand_phone: string | null
  orange_marchand_phone: string | null
}

export type SettingsInput = Omit<Settings, "id">

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await api.get<Settings>("/mobcash/setting")
      return res.data
    },
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<SettingsInput>) => {
      const res = await api.put<Settings>("/mobcash/setting", data)
      return res.data
    },
    onSuccess: () => {
      toast.success("Paramètres enregistrés")
      queryClient.invalidateQueries({ queryKey: ["settings"] })
    },
  })
}
