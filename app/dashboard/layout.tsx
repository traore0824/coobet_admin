"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { isAuthenticated } from "@/lib/auth"
import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardNav } from "@/components/dashboard-nav"
import { Loader2 } from "lucide-react"
import { navItems } from "@/lib/navigation"
import { CONFIG } from "@/lib/config"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Check if we're in the browser
    if (typeof window === 'undefined') {
      return
    }

    // Client-side authentication and access control check
    const checkAuthAndAccess = () => {
      try {
        const authenticated = isAuthenticated()
        if (!authenticated) {
          router.push("/login")
          return
        }

        // Feature flag access control
        const currentItem = navItems.find(item => item.href === pathname)
        if (currentItem?.feature && !CONFIG.FEATURES[currentItem.feature]) {
          console.warn(`Access denied to disabled feature: ${currentItem.feature}`)
          router.push("/dashboard")
          return
        }

        setIsChecking(false)
      } catch (error) {
        console.error("Auth check error:", error)
        // On error, redirect to login as fallback
        router.push("/login")
      }
    }

    // Small delay to ensure localStorage is ready
    const timer = setTimeout(checkAuthAndAccess, 100)

    // Fallback timeout - if still checking after 2 seconds, proceed anyway
    const fallbackTimer = setTimeout(() => {
      setIsChecking(false)
    }, 2000)

    return () => {
      clearTimeout(timer)
      clearTimeout(fallbackTimer)
    }
  }, [router, pathname])

  // Show loading while checking authentication
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto" />
          <p className="text-muted-foreground font-medium">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <DashboardHeader />
      <div className="flex">
        <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-muted/30 min-h-[calc(100vh-4rem)]">
          <div className="p-6">
            <DashboardNav />
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
