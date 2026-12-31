"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

export interface Notification {
    id: number
    reference: string | null
    created_at: string
    content: string
    is_read: boolean
    title: string
    user: string
}

export interface NotificationsResponse {
    count: number
    next: string | null
    previous: string | null
    results: Notification[]
}

export interface SendNotificationInput {
    content: string
    title: string
    user_id: string | number | null
}

export function useNotifications(page:number) {
    return useQuery({
        queryKey: ["notifications",page],
        queryFn: async () => {
            const res = await api.get<NotificationsResponse>("/mobcash/notification",{params:{page:page}})
            return res.data
        },
    })
}

export function useSendNotification() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (data: SendNotificationInput) => {
            const url = data.user_id
                ? `/mobcash/notification?user_id=${data.user_id}`
                : `/mobcash/notification`
            const res = await api.post(url, {
                content: data.content,
                title: data.title,
                channel: "push",
            })
            return res.data
        },
        onSuccess: () => {
            toast.success("Notification envoyée")
            queryClient.invalidateQueries({ queryKey: ["notifications"] })
        },
        onError: (error: any) => {
            const details =
                error?.response?.data?.details ||
                error?.response?.data?.detail ||
                "Échec de l'envoi"
            toast.error(String(details))
        },
    })
}
