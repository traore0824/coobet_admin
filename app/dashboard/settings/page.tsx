"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useSettings, useUpdateSettings } from "@/hooks/useSettings"
import { EntetePage } from "@/components/entete-page"
import { Champ, Section } from "@/components/fenetre"
import { EtatListe } from "@/components/filtres"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const VIDE = { whatsapp_phone: "", telegram: "" }

export default function SettingsPage() {
  const { data: settings, isLoading, isError } = useSettings()
  const enregistrer = useUpdateSettings()
  const [f, setF] = useState(VIDE)

  useEffect(() => {
    if (!settings) return
    setF({ whatsapp_phone: settings.whatsapp_phone ?? "", telegram: settings.telegram ?? "" })
  }, [settings])

  return (
    <div className="max-w-2xl space-y-6">
      <EntetePage titre="Paramètres" sousTitre="Limites : Plateformes. Paiements : Réseaux. Règles : Bonus et Coupons." />
      <EtatListe chargement={isLoading} erreur={isError} vide={!settings} texteVide="Aucun paramètre trouvé">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            enregistrer.mutate({ whatsapp_phone: f.whatsapp_phone.trim() || null, telegram: f.telegram.trim() || null })
          }}
        >
          <Section titre="Contacts du support">
            <Champ id="whatsapp" label="WhatsApp" aide="Avec l'indicatif, par exemple 2250700000000">
              <Input id="whatsapp" type="tel" value={f.whatsapp_phone} onChange={(e) => setF({ ...f, whatsapp_phone: e.target.value })} />
            </Champ>
            <Champ id="telegram" label="Telegram">
              <Input id="telegram" value={f.telegram} onChange={(e) => setF({ ...f, telegram: e.target.value })} />
            </Champ>
          </Section>
          <Button type="submit" className="w-full sm:w-auto" disabled={enregistrer.isPending}>
            {enregistrer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enregistrer
          </Button>
        </form>
      </EtatListe>
    </div>
  )
}
