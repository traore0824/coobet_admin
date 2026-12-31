"use client"

import { keepPreviousData, useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useDebounced } from "@/hooks/useDebounced"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"
import {Platform} from "@/hooks/usePlatforms";

export interface UserAppId {
    id: number
    user_app_id: string
    created_at: string
    user: string | null
    app_name: string
    app_details:Platform
}

export type UserAppIdInput = {
    user_app_id: string
    app_name: string
}

export type UserAppIdFilters  = {
    page?: number
    search?: string,
    app_name?: string
}

export const PAGE_SIZE = 20

export interface UserAppIdPage {
    count: number
    next: string | null
    previous: string | null
    results: UserAppId[]
}

export function useUserAppIds(input: UserAppIdFilters = {}) {
    const search = useDebounced(input.search)
    const page = input.page || 1
    return useQuery({
        placeholderData: keepPreviousData,
        queryKey: ["user-app-ids", search, input.app_name, page],
        queryFn: async () => {
            const params: Record<string, string | number> = { page, page_size: PAGE_SIZE }
            if (search) params.search = search
            if (input.app_name) params.app_name = input.app_name
            const res = await api.get<UserAppId[] | UserAppIdPage>("/mobcash/user-app-id/", { params })
            // Un backend pas encore mis à jour renvoie la liste complète
            if (Array.isArray(res.data)) {
                return { count: res.data.length, next: null, previous: null, results: res.data }
            }
            return res.data
        },
    })
}

export function useCreateUserAppId() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (data: UserAppIdInput) => {
            const res = await api.post<UserAppId>("/mobcash/user-app-id/", data)
            return res.data
        },
        onSuccess: () => {
            toast.success("User App ID created successfully!")
            queryClient.invalidateQueries({ queryKey: ["user-app-ids"] })
        },
    })
}

export function useUpdateUserAppId() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, data }: { id: number; data: UserAppIdInput }) => {
            const res = await api.patch<UserAppId>(`/mobcash/user-app-id/${id}/`, data)
            return res.data
        },
        onSuccess: () => {
            toast.success("User App ID updated successfully!")
            queryClient.invalidateQueries({ queryKey: ["user-app-ids"] })
        },
    })
}

export function useDeleteUserAppId() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/mobcash/user-app-id/${id}/`)
        },
        onSuccess: () => {
            toast.success("User App ID deleted successfully!")
            queryClient.invalidateQueries({ queryKey: ["user-app-ids"] })
        },
    })
}
