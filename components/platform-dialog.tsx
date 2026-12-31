"use client"

import { useEffect, useRef, useState } from "react"
import { ImagePlus, Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"
import api from "@/lib/axios"
import { useCreatePlatform, useUpdatePlatform, type Platform, type PlatformInput } from "@/hooks/usePlatforms"
import { Champ, Fenetre, Interrupteur, Section } from "@/components/fenetre"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const VIDE = {
  name: "",
  image: "",
  enable: true,
  active_for_deposit: true,
  active_for_with: true,
  manual_processing: false,
  betmomo_token: "",
  betmomo_email: "",
  betmomo_password: "",
  minimun_deposit: "200",
  max_deposit: "100000",
  minimun_with: "300",
  max_win: "1000000",
  deposit_commission_percent: "0",
  withdrawal_commission_percent: "0",
  order: "",
  city: "",
  street: "",
  deposit_tuto_link: "",
  withdrawal_tuto_link: "",
  why_withdrawal_fail: "",
  hash: "",
  cashdeskid: "",
  cashierpass: "",
}
type Formulaire = typeof VIDE
type CleTexte = { [K in keyof Formulaire]: Formulaire[K] extends string ? K : never }[keyof Formulaire]

/** Codes d'accès : jamais réaffichés, vides = inchangés. */
const SECRETS = [
  "hash",
  "cashdeskid",
  "cashierpass",
  "betmomo_token",
  "betmomo_email",
  "betmomo_password",
] as const

function depuis(p: Platform): Formulaire {
  const f: Record<string, string | boolean> = {}
  for (const [cle, defaut] of Object.entries(VIDE)) {
    const valeur = p[cle as keyof Platform]
    f[cle] = typeof defaut === "boolean" ? Boolean(valeur ?? defaut) : String(valeur ?? "")
  }
  for (const cle of SECRETS) f[cle] = ""
  return f as Formulaire
}

function versApi(f: Formulaire): PlatformInput {
  const texte = (v: string) => v.trim() || null
  const data: Record<string, unknown> = {
    ...f,
    minimun_deposit: Number(f.minimun_deposit),
    max_deposit: Number(f.max_deposit),
    minimun_with: Number(f.minimun_with),
    max_win: Number(f.max_win),
    order: f.order === "" ? null : Number(f.order),
  }
  for (const cle of ["city", "street", "deposit_tuto_link", "withdrawal_tuto_link", "why_withdrawal_fail"] as const) data[cle] = texte(f[cle])
  for (const cle of SECRETS) if (!f[cle].trim()) delete data[cle]
  return data as unknown as PlatformInput
}

export function PlatformDialog({ open, onOpenChange, platform }: { open: boolean; onOpenChange: (open: boolean) => void; platform?: Platform }) {
  const creer = useCreatePlatform()
  const modifier = useUpdatePlatform()
  const fichier = useRef<HTMLInputElement>(null)
  const [envoi, setEnvoi] = useState(false)
  const [f, setF] = useState<Formulaire>(VIDE)
  const change = (c: Partial<Formulaire>) => setF((avant) => ({ ...avant, ...c }))
  const occupe = creer.isPending || modifier.isPending || envoi

  useEffect(() => {
    if (open) setF(platform ? depuis(platform) : VIDE)
  }, [open, platform])

  const envoyerImage = async (image?: File) => {
    if (!image) return
    if (!image.type.startsWith("image/")) return void toast.error("Choisissez une image")
    if (image.size > 5 * 1024 * 1024) return void toast.error("L'image doit faire moins de 5 Mo")
    setEnvoi(true)
    try {
      const form = new FormData()
      form.append("file", image)
      const res = await api.post<{ file: string }>("/mobcash/upload", form, { headers: { "Content-Type": "multipart/form-data" } })
      change({ image: res.data.file })
    } catch {
      // Le message d'erreur est déjà affiché par lib/axios
    } finally {
      setEnvoi(false)
      if (fichier.current) fichier.current.value = ""
    }
  }

  const enregistrer = () => {
    if (!f.image) return void toast.error("Ajoutez le logo de la plateforme")
    if (Number(f.max_deposit) < Number(f.minimun_deposit)) return void toast.error("Le dépôt maximum est plus petit que le minimum")
    const data = versApi(f)
    const fini = { onSuccess: () => onOpenChange(false) }
    if (platform) modifier.mutate({ id: platform.id, data }, fini)
    else creer.mutate({ data }, fini)
  }

  const champ = (cle: CleTexte, label: string, props: React.ComponentProps<typeof Input> = {}, aide?: string) => (
    <Champ id={`p-${cle}`} label={label} aide={aide}>
      <Input id={`p-${cle}`} value={f[cle]} onChange={(e) => change({ [cle]: e.target.value } as Partial<Formulaire>)} {...props} />
    </Champ>
  )
  const montant = { type: "number", min: 0, inputMode: "numeric", required: true } as const
  const taux = { type: "number", min: 0, max: 100, step: 0.01, inputMode: "decimal", required: true } as const
  const lien = { type: "url", placeholder: "https://" } as const
  const secret = { type: "password", autoComplete: "new-password", placeholder: platform ? "Inchangé" : "" } as const

  return (
    <Fenetre
      open={open}
      onOpenChange={onOpenChange}
      titre={platform ? platform.name : "Nouvelle plateforme"}
      description={platform ? "Modifier la plateforme" : "Ajouter un site de paris"}
      onSubmit={enregistrer}
      occupe={occupe}
    >
      <Section titre="Identité">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {f.image ? <img src={f.image} alt="Logo" className="h-16 w-16 rounded-lg border object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed"><ImagePlus className="h-6 w-6 text-muted-foreground" /></span>}
          <input ref={fichier} type="file" accept="image/*" className="hidden" onChange={(e) => envoyerImage(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" onClick={() => fichier.current?.click()} disabled={occupe}>
            {envoi && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {f.image ? "Changer le logo" : "Ajouter le logo"}
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          {champ("name", "Nom", { required: true })}
          {champ("order", "Position", { type: "number", inputMode: "numeric" })}
        </div>
      </Section>

      <Section titre="Disponibilité">
        <Interrupteur id="p-enable" label="Affichée aux clients" checked={f.enable} onChange={(enable) => change({ enable })} />
        <Interrupteur id="p-dep" label="Dépôts ouverts" checked={f.active_for_deposit} onChange={(active_for_deposit) => change({ active_for_deposit })} />
        <Interrupteur id="p-ret" label="Retraits ouverts" checked={f.active_for_with} onChange={(active_for_with) => change({ active_for_with })} />
        {platform && "manual_processing" in platform && (
          <Interrupteur
            id="p-man"
            label="Traitement manuel"
            aide="Un admin crédite ou paie lui-même chaque transaction."
            checked={f.manual_processing}
            onChange={(manual_processing) => change({ manual_processing })}
          />
        )}
      </Section>

      <Section titre="Limites (F)">
        <div className="grid grid-cols-2 gap-4">
          {champ("minimun_deposit", "Dépôt minimum", montant)}
          {champ("max_deposit", "Dépôt maximum", montant)}
          {champ("minimun_with", "Retrait minimum", montant)}
          {champ("max_win", "Gain maximum", montant)}
        </div>
      </Section>

      <Section titre="Commissions (%)">
        <p className="text-sm text-muted-foreground">Ce que cette plateforme vous reverse. Sert à calculer les gains dans Comptabilité.</p>
        <div className="grid grid-cols-2 gap-4">
          {champ("deposit_commission_percent", "Sur les dépôts", taux)}
          {champ("withdrawal_commission_percent", "Sur les retraits", taux)}
        </div>
      </Section>

      <Section titre="Adresse pour les retraits">
        <div className="grid gap-4 sm:grid-cols-2">
          {champ("city", "Ville")}
          {champ("street", "Rue")}
        </div>
      </Section>

      <Section titre="Liens d'aide">
        {champ("deposit_tuto_link", "Tutoriel dépôt", lien)}
        {champ("withdrawal_tuto_link", "Tutoriel retrait", lien)}
        {champ("why_withdrawal_fail", "Aide si le retrait échoue", lien)}
      </Section>

      <Section titre="Accès à la caisse">
        {platform && <p className="text-sm text-muted-foreground">Laissez vide pour garder les accès actuels.</p>}
        {champ("hash", "Hash", secret)}
        <div className="grid gap-4 sm:grid-cols-2">
          {champ("cashdeskid", "ID de la caisse", { autoComplete: "off", placeholder: platform ? "Inchangé" : "" })}
          {champ("cashierpass", "Mot de passe caissier", secret)}
        </div>
      </Section>

      {/* Seulement si le serveur de la marque connaît BetMomo */}
      {platform && "has_betmomo_token" in platform && (
        <Section titre="BetMomo">
          <p className="text-sm text-muted-foreground">
            {platform?.has_betmomo_token ? "Un token est déjà enregistré. Laissez vide pour le garder." : "À remplir seulement si la plateforme passe par BetMomo."}
          </p>
          {champ("betmomo_token", "Token", secret)}
          <div className="grid gap-4 sm:grid-cols-2">
            {champ("betmomo_email", "Email du dealer", { autoComplete: "off" })}
            {champ("betmomo_password", "Mot de passe du dealer", secret)}
          </div>
        </Section>
      )}
    </Fenetre>
  )
}
