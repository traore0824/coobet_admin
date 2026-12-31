export const CONFIG = {
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "TrovaBet Admin",
  APP_TITLE: process.env.NEXT_PUBLIC_APP_TITLE || "Tableau de Bord Admin TrovaBet",
  APP_DESCRIPTION: process.env.NEXT_PUBLIC_APP_DESCRIPTION || "Administration TrovaBet",
  BASE_URL: process.env.NEXT_PUBLIC_BASE_URL || "https://api.trovebet.io/",

  /** APK de cet admin, dans public/ (vide : aucun) */
  ADMIN_APK:
    process.env.NEXT_PUBLIC_ADMIN_APK ||
    ((process.env.NEXT_PUBLIC_BASE_URL || "").includes("souman.io") ? "/apk/souman-admin.apk" : ""),
  /** SUPER PRO est le service de paiement de la marque */
  SUPERPRO: process.env.NEXT_PUBLIC_ENABLE_SUPERPRO !== "false",

  // Feature Flags - Enable/Disable Pages
  FEATURES: {
    USERS: process.env.NEXT_PUBLIC_ENABLE_USERS !== "false",
    NETWORKS: process.env.NEXT_PUBLIC_ENABLE_NETWORKS !== "false",
    TELEPHONES: process.env.NEXT_PUBLIC_ENABLE_TELEPHONES !== "false",
    USER_APP_IDS: process.env.NEXT_PUBLIC_ENABLE_USER_APP_IDS !== "false",
    NOTIFICATIONS: process.env.NEXT_PUBLIC_ENABLE_NOTIFICATIONS !== "false",
    BONUSES: process.env.NEXT_PUBLIC_ENABLE_BONUSES !== "false",
    COUPONS: process.env.NEXT_PUBLIC_ENABLE_COUPONS !== "false",
    ADVERTISEMENTS: process.env.NEXT_PUBLIC_ENABLE_ADVERTISEMENTS !== "false",
    TRANSACTIONS: process.env.NEXT_PUBLIC_ENABLE_TRANSACTIONS !== "false",
    // Défaut false (TrovaBet) — activer avec NEXT_PUBLIC_ENABLE_*=true
    RECHARGES: process.env.NEXT_PUBLIC_ENABLE_RECHARGES === "true",
    USER_CREDITS: process.env.NEXT_PUBLIC_ENABLE_USER_CREDITS === "true",
    PLATFORMS: process.env.NEXT_PUBLIC_ENABLE_PLATFORMS !== "false",
    SETTINGS: process.env.NEXT_PUBLIC_ENABLE_SETTINGS !== "false",
    WHATSAPP_BOT: process.env.NEXT_PUBLIC_ENABLE_WHATSAPP_BOT !== "false",
    // Défaut false (TrovaBet) — activer avec NEXT_PUBLIC_ENABLE_CRYPTO*=true
    CRYPTO: process.env.NEXT_PUBLIC_ENABLE_CRYPTO === "true",
    CRYPTO_NETWORKS: process.env.NEXT_PUBLIC_ENABLE_CRYPTO_NETWORKS === "true",
    CRYPTO_TRANSACTIONS: process.env.NEXT_PUBLIC_ENABLE_CRYPTO_TRANSACTIONS === "true",
    CANCELLATION_DEBT_BLACKLIST:
      process.env.NEXT_PUBLIC_ENABLE_CANCELLATION_DEBT_BLACKLIST === "true",
    MY_SOLDE: process.env.NEXT_PUBLIC_ENABLE_MY_SOLDE !== "false",
  },
};

