"use client"

import { keepPreviousData, useQuery, useMutation } from "@tanstack/react-query"
import api from "@/lib/axios"
import { useDebounced } from "@/hooks/useDebounced"

export interface Bonus {
    id: number
    created_at: string
    amount: string
    reason_bonus: string
    transaction: string | null
    user: {
        id: number,
        first_name: string,
        last_name: string,
        email: string,
    }
}

export interface BonusesResponse {
    count: number
    next: string | null
    previous: string | null
    results: Bonus[]
}

export function useBonuses(input: { search?: string; page?: number; page_size?: number } = {}) {
    const filters = { ...input, search: useDebounced(input.search) }
    return useQuery({
        placeholderData: keepPreviousData,
        queryKey: ["bonuses", filters],
        queryFn: async () => {
            const res = await api.get<BonusesResponse>("/mobcash/bonus", { params: filters })
            return res.data
        },
    })
}

export interface CreateBonusPayload {
    email: string
    amount: number
    reason_bonus?: string
    transaction?: number | null
}



export function useCreateBonus() {
    return useMutation({
        mutationFn: async (payload: CreateBonusPayload) => {
            const res = await api.post("mobcash/create-bonus", payload)
            return res.data
        },
    })
}
