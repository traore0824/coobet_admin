"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Settings, SettingsInput } from "@/hooks/useSettings"

type Errors = { [key: string]: string }

/** Résumé en une phrase de ce que gagne le parrain. */
export function referralSummary(s: Partial<Settings>) {
  const gain = s.referral_bonus_type === "fixed" ? `${Number(s.referral_bonus_fixed) || 0} FCFA` : `${Number(s.bonus_percent) || 0} %`
  const n = Number(s.referral_bonus_limit) || 0
  const limit = !n ? "sur tous les dépôts" : n === 1 ? "sur le 1er dépôt" : `sur les ${n} premiers dépôts`
  return `${gain} ${limit} de chaque filleul`
}

export function validateReferral(s: SettingsInput): Errors {
  const errors: Errors = {}
  if (s.referral_bonus) {
    if (s.referral_bonus_type === "fixed") {
      if (!(Number(s.referral_bonus_fixed) > 0)) errors.referral_bonus_fixed = "Indiquez un montant supérieur à 0"
    } else if (!(Number(s.bonus_percent) > 0 && Number(s.bonus_percent) < 100)) {
      errors.bonus_percent = "Indiquez un pourcentage entre 0 et 100"
    }
  }
  const n = s.referral_bonus_limit
  if (n !== null && n !== undefined && !(Number.isInteger(n) && n >= 1)) errors.referral_bonus_limit = "Indiquez au moins 1 dépôt"
  return errors
}

export function ReferralBonusFields({ value, onChange, errors, disabled }: {
  value: SettingsInput
  onChange: (patch: Partial<SettingsInput>) => void
  errors: Errors
  disabled?: boolean
}) {
  const fixed = value.referral_bonus_type === "fixed"
  const limited = value.referral_bonus_limit !== null && value.referral_bonus_limit !== undefined
  const field = fixed ? "referral_bonus_fixed" : "bonus_percent"
  const off = disabled || !value.referral_bonus

  return (
    <fieldset className="space-y-4 rounded-lg border p-4 md:col-span-2">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="referral_bonus" className="text-base">Bonus de parrainage</Label>
          <p className="text-sm text-muted-foreground">
            {value.referral_bonus ? `Le parrain gagne ${referralSummary(value)}.` : "Désactivé : les parrains ne gagnent rien."}
          </p>
        </div>
        <Switch id="referral_bonus" checked={value.referral_bonus} onCheckedChange={(c) => onChange({ referral_bonus: c })} disabled={disabled} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="referral_bonus_type">Type de gain</Label>
          <Select value={fixed ? "fixed" : "percent"} onValueChange={(v) => onChange({ referral_bonus_type: v as "percent" | "fixed" })} disabled={off}>
            <SelectTrigger id="referral_bonus_type" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="percent">Pourcentage du dépôt</SelectItem>
              <SelectItem value="fixed">Montant fixe par dépôt</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={field}>{fixed ? "Montant fixe (FCFA)" : "Pourcentage (%)"}</Label>
          <Input id={field} type="number" min="0" step={fixed ? "1" : "0.01"} value={value[field] ?? ""} onChange={(e) => onChange({ [field]: e.target.value })} disabled={off} className={errors[field] ? "border-destructive" : ""} />
          {errors[field] && <p className="text-xs text-destructive">{errors[field]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="referral_limit_mode">Limite</Label>
          <Select value={limited ? "limited" : "unlimited"} onValueChange={(v) => onChange({ referral_bonus_limit: v === "limited" ? 1 : null })} disabled={off}>
            <SelectTrigger id="referral_limit_mode" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="unlimited">Illimité (tous les dépôts)</SelectItem>
              <SelectItem value="limited">Limité (premiers dépôts)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {limited && (
          <div className="space-y-2">
            <Label htmlFor="referral_bonus_limit">Dépôts récompensés par filleul</Label>
            <Input id="referral_bonus_limit" type="number" min="1" step="1" value={value.referral_bonus_limit || ""} onChange={(e) => onChange({ referral_bonus_limit: Number(e.target.value) })} disabled={off} className={errors.referral_bonus_limit ? "border-destructive" : ""} />
            {errors.referral_bonus_limit && <p className="text-xs text-destructive">{errors.referral_bonus_limit}</p>}
          </div>
        )}
      </div>
      {fixed && value.referral_bonus && (
        <p className="text-sm text-muted-foreground">
          Attention : ce montant est donné quel que soit le dépôt, même le minimum
          {Number(value.minimum_deposit) > 0 ? ` (${Number(value.minimum_deposit)} FCFA)` : ""}.
        </p>
      )}
    </fieldset>
  )
}
