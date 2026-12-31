"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

export interface Network {
  id: number
  created_at: string
  name: string
  placeholder: string
  public_name: string
  country_code: string
  indication: string
  image: string
  withdrawal_message: string | null
  deposit_api: string
  withdrawal_api: string
  otp_required: boolean
  deposit_message: string
  active_for_deposit: boolean
  active_for_with: boolean
  payment_mode: "link" | "agent" | "ussd"
  payment_link: string | null
  ussd_code: string | null
  credit_mode: "fees" | "received"
  reduce_fee: boolean
  fee_payin: number
  fee_slice_enabled: boolean
  fee_slice_threshold: number
  fee_slice_low_percent: string
  fee_slice_high_percent: string
  fee_slice_fixed: number
  customer_pay_fee: boolean
  manual_processing: boolean
}

export type NetworkInput = Omit<Network, "id" | "created_at">

export interface NetworksResponse {
  count: number
  next: string | null
  previous: string | null
  results: Network[]
}

export interface NetworkFilters {
  page?: number
  page_size?: number
}

export function useNetworks(filters: NetworkFilters = {}) {
  return useQuery({
    queryKey: ["networks", filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {}
      if (filters.page) params.page = filters.page
      if (filters.page_size) params.page_size = filters.page_size

      const res = await api.get<Network[] | NetworksResponse>("/mobcash/network", { params })
      
      // Handle both array response and paginated response
      if (Array.isArray(res.data)) {
        return {
          count: res.data.length,
          next: null,
          previous: null,
          results: res.data,
        } as NetworksResponse
      }
      
      return res.data as NetworksResponse
    },
  })
}

export function useCreateNetwork() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: NetworkInput) => {
      const res = await api.post<Network>("/mobcash/network", data)
      return res.data
    },
    onSuccess: () => {
      toast.success("Réseau créé")
      queryClient.invalidateQueries({ queryKey: ["networks"] })
    },
  })
}

export function useUpdateNetwork() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<NetworkInput> }) => {
      const res = await api.patch<Network>(`/mobcash/network/${id}`, data)
      return res.data
    },
    onSuccess: () => {
      toast.success("Réseau modifié")
      queryClient.invalidateQueries({ queryKey: ["networks"] })
    },
  })
}

export function useDeleteNetwork() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/mobcash/network/${id}`)
    },
    onSuccess: () => {
      toast.success("Réseau supprimé")
      queryClient.invalidateQueries({ queryKey: ["networks"] })
    },
  })
}
