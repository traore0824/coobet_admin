"use client"

import { useEffect, useState } from "react"
import { Loader2, Pencil } from "lucide-react"
import { useSettings, useUpdateSettings, type SettingsInput } from "@/hooks/useSettings"
import { ReferralBonusFields, referralSummary, validateReferral } from "@/components/referral-bonus-fields"
import { Champ, Fenetre, Interrupteur, Section } from "@/components/fenetre"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** Réglages des bonus, sur la page Bonus (plus dans les Paramètres). */
export function ReglesBonus() {
  const { data: s } = useSettings()
  const enregistrer = useUpdateSettings()
  const [open, setOpen] = useState(false)
  const [f, setF] = useState<Partial<SettingsInput>>({})
  const [erreurs, setErreurs] = useState<Record<string, string>>({})
  const change = (c: Partial<SettingsInput>) => {
    setF((avant) => ({ ...avant, ...c }))
    setErreurs({})
  }
  const options = Boolean(s && "referral_bonus_type" in s)

  useEffect(() => {
    if (!s || !open) return
    setErreurs({})
    setF({
      bonus_percent: s.bonus_percent,
      referral_bonus: s.referral_bonus,
      ...("referral_bonus_type" in s
        ? {
            referral_bonus_type: s.referral_bonus_type || "percent",
            referral_bonus_fixed: s.referral_bonus_fixed || "0",
            referral_bonus_limit: s.referral_bonus_limit ?? null,
          }
        : {}),
      deposit_reward: s.deposit_reward,
      deposit_reward_percent: s.deposit_reward_percent,
      reward_mini_withdrawal: s.reward_mini_withdrawal,
    })
  }, [s, open])

  if (!s) return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />

  const valider = () => {
    const e = options ? validateReferral(f as SettingsInput) : {}
    setErreurs(e)
    if (Object.keys(e).length) return
    enregistrer.mutate(
      { ...f, bonus_percent: f.bonus_percent || "0", ...(options ? { referral_bonus_fixed: f.referral_bonus_fixed || "0" } : {}) },
      { onSuccess: () => setOpen(false) },
    )
  }

  return (
    <Section
      titre="Règles des bonus"
      action={
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Pencil className="mr-2 h-4 w-4" />
          Modifier
        </Button>
      }
    >
      <dl className="grid gap-4 text-sm sm:grid-cols-3">
        {[
          ["Parrainage", !s.referral_bonus ? "Désactivé" : options ? referralSummary(s) : `${Number(s.bonus_percent)} % des dépôts des filleuls`],
          ["Récompense de dépôt", s.deposit_reward ? `${Number(s.deposit_reward_percent)} % du dépôt` : "Désactivée"],
          ["Retrait minimum des bonus", `${Number(s.reward_mini_withdrawal)} F`],
        ].map(([label, valeur]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{valeur}</dd>
          </div>
        ))}
      </dl>
      <Fenetre open={open} onOpenChange={setOpen} titre="Règles des bonus" description="Ce que gagnent les parrains et les clients." onSubmit={valider} occupe={enregistrer.isPending}>
        {options ? (
          <ReferralBonusFields value={f as SettingsInput} onChange={change} errors={erreurs} disabled={enregistrer.isPending} />
        ) : (
          <Section titre="Parrainage">
            <Interrupteur id="parrainage" label="Récompenser les parrains" checked={Boolean(f.referral_bonus)} onChange={(v) => change({ referral_bonus: v })} />
            {f.referral_bonus && (
              <Champ id="parrain_pct" label="Pourcentage du dépôt du filleul (%)">
                <Input id="parrain_pct" type="number" min="0" max="99.99" step="0.01" required value={f.bonus_percent ?? ""} onChange={(e) => change({ bonus_percent: e.target.value })} />
              </Champ>
            )}
          </Section>
        )}
        <Section titre="Récompense de dépôt">
          <Interrupteur id="recompense" label="Récompenser chaque dépôt" checked={Boolean(f.deposit_reward)} onChange={(v) => change({ deposit_reward: v })} />
          {f.deposit_reward && (
            <Champ id="recompense_pct" label="Pourcentage du dépôt (%)">
              <Input id="recompense_pct" type="number" min="0" step="0.01" required value={f.deposit_reward_percent ?? ""} onChange={(e) => change({ deposit_reward_percent: e.target.value })} />
            </Champ>
          )}
        </Section>
        <Section titre="Retrait des bonus">
          <Champ id="bonus_min" label="Montant minimum (F)">
            <Input id="bonus_min" type="number" min="0" required value={f.reward_mini_withdrawal ?? ""} onChange={(e) => change({ reward_mini_withdrawal: e.target.value })} />
          </Champ>
        </Section>
      </Fenetre>
    </Section>
  )
}
