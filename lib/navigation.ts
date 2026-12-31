import {
    Users,
    Network,
    Phone,
    Award as IdCard,
    Bell,
    Gift,
    ArrowLeftRight,
    Settings,
    LayoutDashboard,
    Wallet,
    Layers,
    Ticket,
    Megaphone,
    CreditCard,
    LucideIcon,
    HandCoins,
    Bitcoin,
    Coins,
    Ban,
    PiggyBank,
    MessageCircle,
    Smartphone,
} from "lucide-react"

import { CONFIG } from "./config"

export type NavFeature = keyof typeof CONFIG.FEATURES | null

export interface NavItem {
    href: string
    label: string
    icon: LucideIcon
    feature: NavFeature
}

export const navItems: NavItem[] = [
    { href: "/dashboard", label: "Tableau de Bord", icon: LayoutDashboard, feature: null },
    { href: "/dashboard/users", label: "Utilisateurs", icon: Users, feature: "USERS" },
    { href: "/dashboard/networks", label: "Réseaux", icon: Network, feature: "NETWORKS" },
    { href: "/dashboard/telephones", label: "Téléphones", icon: Phone, feature: "TELEPHONES" },
    { href: "/dashboard/user-app-ids", label: "IDs Utilisateur", icon: IdCard, feature: "USER_APP_IDS" },
    { href: "/dashboard/notifications", label: "Expédition de notification", icon: Bell, feature: "NOTIFICATIONS" },
    { href: "/dashboard/bonuses", label: "Bonus", icon: Gift, feature: "BONUSES" },
    { href: "/dashboard/transactions", label: "Transactions", icon: ArrowLeftRight, feature: "TRANSACTIONS" },
    { href: "/dashboard/platforms", label: "Plateformes", icon: Layers, feature: "PLATFORMS" },
    { href: "/dashboard/my-solde", label: "Comptabilité", icon: PiggyBank, feature: "MY_SOLDE" },
    { href: "/dashboard/coupons", label: "Coupons", icon: Ticket, feature: "COUPONS" },
    { href: "/dashboard/advertisements", label: "Annonces", icon: Megaphone, feature: "ADVERTISEMENTS" },
    { href: "/dashboard/applications", label: "Applications", icon: Smartphone, feature: null },
    { href: "/dashboard/user-credits", label: "Crediter fraud", icon: HandCoins, feature: "USER_CREDITS" },
    { href: "/dashboard/cancellation-debt-blacklist", label: "Liste noire", icon: Ban, feature: "CANCELLATION_DEBT_BLACKLIST" },
    // Masqué (Souman) : { href: "/dashboard/whatsapp-bot", label: "WhatsApp Bot", icon: MessageCircle, feature: "WHATSAPP_BOT" },
    // Masqué (Souman) : { href: "/dashboard/recharges", label: "Recharges", icon: CreditCard, feature: "RECHARGES" },
    { href: "/dashboard/crypto", label: "Cryptomonnaies", icon: Bitcoin, feature: "CRYPTO" },
    { href: "/dashboard/crypto-network", label: "Réseaux Crypto", icon: Coins, feature: "CRYPTO_NETWORKS" },
    { href: "/dashboard/crypto-transactions", label: "Transactions Crypto", icon: ArrowLeftRight, feature: "CRYPTO_TRANSACTIONS" },
    { href: "/dashboard/settings", label: "Paramètres", icon: Settings, feature: "SETTINGS" },
]
