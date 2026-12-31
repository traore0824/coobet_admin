"use client"

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useDebounced } from "@/hooks/useDebounced"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

export interface Telephone {
    id: number
    created_at: string
    phone: string
    user: string | null
    network: number
}

export type TelephoneInput = {
    phone: string
    network: number
}

export type phoneParams = {
    page?: number
    search?: string
    network?: number
}

export const PAGE_SIZE = 20

export interface TelephonePage {
    count: number
    next: string | null
    previous: string | null
    results: Telephone[]
}

export function useTelephones(input: phoneParams = {}) {
    const search = useDebounced(input.search)
    const page = input.page || 1
    return useQuery({
        placeholderData: keepPreviousData,
        queryKey: ["telephones", search, input.network, page],
        queryFn: async () => {
            const params: Record<string, string | number> = { page, page_size: PAGE_SIZE }
            if (search) params.search = search
            if (input.network) params.network = input.network
            const res = await api.get<Telephone[] | TelephonePage>("/mobcash/user-phone/", { params })
            // Un backend pas encore mis à jour renvoie la liste complète
            if (Array.isArray(res.data)) {
                return { count: res.data.length, next: null, previous: null, results: res.data }
            }
            return res.data
        },
    })
}

export function useCreateTelephone() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (data: TelephoneInput) => {
            const res = await api.post<Telephone>("/mobcash/user-phone/", data)
            return res.data
        },
        onSuccess: () => {
            toast.success("Téléphone créé avec succès!")
            queryClient.invalidateQueries({ queryKey: ["telephones"] })
        },
    })
}

export function useUpdateTelephone() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: TelephoneInput }) => {
            const res = await api.patch<Telephone>(`/mobcash/user-phone/${id}/`, data)
            return res.data
        },
        onSuccess: () => {
            toast.success("Téléphone mis à jour avec succès!")
            queryClient.invalidateQueries({ queryKey: ["telephones"] })
        },
    })
}

export function useDeleteTelephone() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/mobcash/user-phone/${id}/`)
        },
        onSuccess: () => {
            toast.success("Téléphone supprimé avec succès!")
            queryClient.invalidateQueries({ queryKey: ["telephones"] })
        },
    })
}
