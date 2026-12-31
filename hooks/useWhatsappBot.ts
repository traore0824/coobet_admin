"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

export type WhatsappBotStatus =
  | "open"
  | "connecting"
  | "close"
  | "missing"
  | "unconfigured"

export interface WhatsappBotQr {
  base64: string
  count?: number | null
  pairing_code?: string | null
}

export interface WhatsappBotState {
  configured: boolean
  instance: string
  status: WhatsappBotStatus
  number: string | null
  profile_name: string | null
  qr: WhatsappBotQr | null
}

export function useWhatsappBot() {
  return useQuery({
    queryKey: ["whatsapp-bot"],
    queryFn: async () => {
      const res = await api.get<WhatsappBotState>("/mobcash/whatsapp-bot")
      return res.data
    },
    refetchInterval: (query) =>
      query.state.data?.status === "connecting" ? 2500 : 10000,
  })
}

export function useWhatsappBotActions() {
  const queryClient = useQueryClient()

  const connect = useMutation({
    mutationFn: async () => {
      const res = await api.post<WhatsappBotState>("/mobcash/whatsapp-bot")
      return res.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["whatsapp-bot"], data)
      if (data.status === "open") {
        toast.success("WhatsApp déjà connecté.")
      } else {
        toast.success("QR prêt. Scanne-le depuis WhatsApp → Appareils liés.")
      }
    },
  })

  const disconnect = useMutation({
    mutationFn: async () => {
      const res = await api.put<WhatsappBotState>("/mobcash/whatsapp-bot")
      return res.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["whatsapp-bot"], data)
      toast.success("WhatsApp déconnecté.")
    },
  })

  const remove = useMutation({
    mutationFn: async () => {
      const res = await api.delete<WhatsappBotState>("/mobcash/whatsapp-bot")
      return res.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["whatsapp-bot"], data)
      toast.success("Compte WhatsApp supprimé.")
    },
  })

  return { connect, disconnect, remove }
}
