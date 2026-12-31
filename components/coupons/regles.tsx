"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useSettings, useUpdateSettings, type SettingsInput } from "@/hooks/useSettings"
import { useAffichagePronostics, useChangerAffichagePronostics } from "@/hooks/usePredictions"
import { Champ, Interrupteur, Section } from "@/components/fenetre"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function ReglesCoupons() {
  const { data: settings } = useSettings()
  const enregistrer = useUpdateSettings()
  const { data: affichage } = useAffichagePronostics()
  const changerAffichage = useChangerAffichagePronostics()
  const [f, setF] = useState<Partial<SettingsInput>>({})
  const change = (c: Partial<SettingsInput>) => setF((avant) => ({ ...avant, ...c }))

  useEffect(() => {
    if (!settings) return
    setF({
      requires_deposit_to_view_coupon: settings.requires_deposit_to_view_coupon,
      minimun_deposit_before_view_coupon: settings.minimun_deposit_before_view_coupon,
      requires_recent_deposit_to_view_coupon: settings.requires_recent_deposit_to_view_coupon,
      coupon_enable: settings.coupon_enable,
      allow_all_users_publish_coupons: settings.allow_all_users_publish_coupons,
      max_coupons_per_day: settings.max_coupons_per_day,
      max_coupons_per_week: settings.max_coupons_per_week,
    })
  }, [settings])

  if (!settings) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-4">
      <Section titre="Pronostics IA">
        <Interrupteur
          id="ia"
          label="Afficher dans l'application"
          aide="Ils s'ouvrent aux clients qui ont fait un dépôt ou un retrait dans les 7 derniers jours."
          checked={affichage?.enabled ?? false}
          onChange={(v) => changerAffichage.mutate(v)}
          disabled={!affichage || changerAffichage.isPending}
        />
      </Section>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          enregistrer.mutate({ ...f, minimun_deposit_before_view_coupon: f.minimun_deposit_before_view_coupon || "0" })
        }}
      >
        <Section titre="Qui voit les codes coupon ?">
          <Interrupteur
            id="recent"
            label="Dépôt dans les dernières 24 h obligatoire"
            checked={Boolean(f.requires_recent_deposit_to_view_coupon)}
            onChange={(v) => change({ requires_recent_deposit_to_view_coupon: v })}
          />
          <Interrupteur
            id="depot"
            label="Total de dépôts minimum"
            aide="Le client voit les codes quand il a assez déposé en tout."
            checked={Boolean(f.requires_deposit_to_view_coupon)}
            onChange={(v) => change({ requires_deposit_to_view_coupon: v })}
          />
          {f.requires_deposit_to_view_coupon && (
            <Champ id="minimum" label="Montant (F)">
              <Input
                id="minimum"
                type="number"
                min="0"
                value={f.minimun_deposit_before_view_coupon ?? ""}
                onChange={(e) => change({ minimun_deposit_before_view_coupon: e.target.value })}
              />
            </Champ>
          )}
        </Section>
        <Section titre="Codes publiés par les clients">
          <Interrupteur id="publier" label="Autoriser la publication" checked={Boolean(f.coupon_enable)} onChange={(v) => change({ coupon_enable: v })} />
          {f.coupon_enable && (
            <>
              <Interrupteur
                id="tous"
                label="Tous les clients"
                aide="Sinon, seulement les clients choisis."
                checked={Boolean(f.allow_all_users_publish_coupons)}
                onChange={(v) => change({ allow_all_users_publish_coupons: v })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Champ id="max_jour" label="Maximum par jour">
                  <Input id="max_jour" type="number" min="0" required value={f.max_coupons_per_day ?? ""} onChange={(e) => change({ max_coupons_per_day: e.target.value as unknown as number })} />
                </Champ>
                <Champ id="max_semaine" label="Maximum par semaine">
                  <Input id="max_semaine" type="number" min="0" required value={f.max_coupons_per_week ?? ""} onChange={(e) => change({ max_coupons_per_week: e.target.value as unknown as number })} />
                </Champ>
              </div>
            </>
          )}
        </Section>
        <Button type="submit" className="w-full sm:w-auto" disabled={enregistrer.isPending}>
          {enregistrer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Enregistrer les règles
        </Button>
      </form>
    </div>
  )
}
