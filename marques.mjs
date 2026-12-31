import { readFileSync } from "node:fs"

/**
 * Même code pour toutes les marques. marque.json est le SEUL fichier qui change d'un dépôt à l'autre :
 * { "marque": "coobet" } prend les réglages ci-dessous, { "marque": null } prend ceux de Vercel (Souman et autres).
 */
const MARQUES = {
  coobet: {
    NEXT_PUBLIC_BASE_URL: "https://apiv2.coobet.app/",
    NEXT_PUBLIC_APP_NAME: "COOBET Admin",
    NEXT_PUBLIC_APP_TITLE: "Tableau de Bord Admin COOBET",
    NEXT_PUBLIC_APP_DESCRIPTION: "Tableau de bord administrateur pour la plateforme COOBET",
    NEXT_PUBLIC_API_CHOICES: "autopayer:AutoPayer",
    NEXT_PUBLIC_ENABLE_SUPERPRO: "false",
    NEXT_PUBLIC_ADMIN_APK: "/apk/coobet-admin.apk",
  },
}

const { marque } = JSON.parse(readFileSync(new URL("./marque.json", import.meta.url), "utf8"))
if (marque && !MARQUES[marque]) throw new Error(`Marque inconnue dans marque.json : ${marque}`)

export const reglages = marque ? MARQUES[marque] : {}
