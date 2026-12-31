"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { useCreateNetwork, useUpdateNetwork, type Network, type NetworkInput } from "@/hooks/useNetworks"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Hash, ImagePlus, Link2, Loader2, Percent, Store, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import api from "@/lib/axios"
import { toast } from "react-hot-toast"

const RESEAUX: Record<string, string> = {
  mtn: "MTN",
  moov: "Moov",
  orange: "Orange",
  wave: "Wave",
  sbin: "Celtis",
  togocom: "Togocom",
  airtel: "Airtel",
  mpesa: "Mpesa",
  afrimoney: "Afrimoney",
  card: "Carte",
}

const NOMS_API: Record<string, string> = {
  superpro: "SUPER PRO",
  autopayer: "AutoPayer",
  connect: "Connect",
  feexpay: "Feexpay",
}

const API_PROPOSEES = [{ value: "autopayer", label: "AutoPayer" }]

/** L'API déjà enregistrée reste toujours visible, même si elle n'est plus proposée. */
function choixApi(actuelle: string) {
  return API_PROPOSEES.some((c) => c.value === actuelle) || !actuelle
    ? API_PROPOSEES
    : [{ value: actuelle, label: NOMS_API[actuelle] || actuelle }, ...API_PROPOSEES]
}

type Frais = "aucun" | "pourcentage" | "paliers"

const VIDE: NetworkInput = {
  name: "",
  placeholder: "",
  public_name: "",
  country_code: "",
  indication: "",
  image: "",
  deposit_message: "",
  withdrawal_message: null,
  deposit_api: API_PROPOSEES[0].value,
  withdrawal_api: API_PROPOSEES[0].value,
  active_for_deposit: true,
  active_for_with: true,
  payment_mode: "agent",
  payment_link: "",
  ussd_code: "",
  credit_mode: "fees",
  reduce_fee: false,
  fee_payin: 0,
  fee_slice_enabled: false,
  fee_slice_threshold: 50000,
  fee_slice_low_percent: "2.00",
  fee_slice_high_percent: "1.00",
  fee_slice_fixed: 0,
  customer_pay_fee: false,
  otp_required: false,
  manual_processing: false,
}

/** Garde seulement les champs du formulaire : un null du serveur prend la valeur par défaut. */
function depuisReseau(n: Network): NetworkInput {
  const champs = { ...VIDE } as Record<string, unknown>
  for (const cle of Object.keys(VIDE)) champs[cle] = (n as unknown as Record<string, unknown>)[cle] ?? champs[cle]
  return champs as unknown as NetworkInput
}

function Section({ titre, action, children }: { titre: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border bg-card p-4 text-card-foreground">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-base font-semibold">{titre}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

function Champ({ id, label, aide, children }: { id: string; label: string; aide?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {aide && <p className="text-xs text-muted-foreground">{aide}</p>}
    </div>
  )
}

function Choix<T extends string>({
  titre,
  options,
  value,
  onChange,
  colonnes,
}: {
  titre: string
  options: { value: T; label: string; aide: string; icone: React.ElementType; bloque?: boolean }[]
  value: T
  onChange: (v: T) => void
  colonnes: string
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{titre}</p>
      <div role="radiogroup" aria-label={titre} className={cn("grid gap-2", colonnes)}>
        {options.map((o) => {
          const Icone = o.icone
          const choisi = value === o.value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={choisi}
              disabled={o.bloque}
              onClick={() => onChange(o.value)}
              className={cn(
                "flex items-start gap-3 rounded-lg border-2 p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                choisi ? "border-primary bg-primary/10" : "border-border hover:border-primary/50",
              )}
            >
              <Icone className={cn("mt-0.5 h-5 w-5 shrink-0", choisi ? "text-primary" : "text-muted-foreground")} />
              <span className="space-y-0.5">
                <span className="block text-sm font-semibold text-foreground">{o.label}</span>
                <span className="block text-xs text-muted-foreground">{o.aide}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface NetworkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  network?: Network
}

export function NetworkDialog({ open, onOpenChange, network }: NetworkDialogProps) {
  const createNetwork = useCreateNetwork()
  const updateNetwork = useUpdateNetwork()
  const fichier = useRef<HTMLInputElement>(null)
  const [f, setF] = useState<NetworkInput>(VIDE)
  const [envoiImage, setEnvoiImage] = useState(false)

  useEffect(() => {
    if (open) setF(network ? depuisReseau(network) : VIDE)
  }, [network, open])

  const change = (champs: Partial<NetworkInput>) => setF((avant) => ({ ...avant, ...champs }))
  const occupe = createNetwork.isPending || updateNetwork.isPending || envoiImage

  const frais: Frais = f.fee_slice_enabled ? "paliers" : f.reduce_fee ? "pourcentage" : "aucun"
  const montantRecuPossible = f.deposit_api === "superpro"
  const codeFourni = f.deposit_api === "autopayer"

  const envoyerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const image = e.target.files?.[0]
    e.target.value = ""
    if (!image) return
    if (image.size > 5 * 1024 * 1024) {
      toast.error("L'image doit faire moins de 5 Mo")
      return
    }
    setEnvoiImage(true)
    try {
      const corps = new FormData()
      corps.append("file", image)
      const { data } = await api.post<{ file: string }>("/mobcash/upload", corps, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      if (!data.file) throw new Error("réponse sans fichier")
      change({ image: data.file })
    } catch {
      toast.error("L'image n'a pas pu être envoyée")
    } finally {
      setEnvoiImage(false)
    }
  }

  const enregistrer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name) return void toast.error("Choisissez le réseau")
    if (!f.image) return void toast.error("Ajoutez le logo du réseau")
    if (f.payment_mode === "link" && !f.payment_link?.trim().startsWith("https://"))
      return void toast.error("Mettez le lien de paiement (https://...)")
    if (f.payment_mode === "ussd" && !f.ussd_code?.trim() && !codeFourni)
      return void toast.error("Mettez le code USSD")

    const data: NetworkInput = {
      ...f,
      payment_link: f.payment_link?.trim() || null,
      ussd_code: f.ussd_code?.trim() || null,
      credit_mode: montantRecuPossible ? f.credit_mode : "fees",
    }
    const onSuccess = () => onOpenChange(false)
    const onError = (erreur: any) => {
      const detail = erreur?.response?.data
      const premier = detail && typeof detail === "object" ? Object.values(detail).flat()[0] : null
      toast.error(typeof premier === "string" ? premier : "Le réseau n'a pas pu être enregistré")
    }
    if (network) updateNetwork.mutate({ id: network.id, data }, { onSuccess, onError })
    else createNetwork.mutate(data, { onSuccess, onError })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-dvh max-h-dvh w-full max-w-full flex-col gap-0 overflow-hidden rounded-none p-0 sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-lg">
        <DialogHeader className="border-b px-4 py-4 pr-12 text-left sm:px-6">
          <DialogTitle>{network ? `Modifier ${network.public_name || network.name}` : "Ajouter un réseau"}</DialogTitle>
          <DialogDescription>Comment le client paie, et ce qu'on recharge.</DialogDescription>
        </DialogHeader>

        <form onSubmit={enregistrer} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-muted/30 p-4 sm:p-6">
            <Section titre="Réseau">
              <div className="flex items-center gap-4">
                <input ref={fichier} type="file" accept="image/*" onChange={envoyerImage} className="hidden" />
                <button
                  type="button"
                  onClick={() => fichier.current?.click()}
                  disabled={occupe}
                  aria-label="Changer le logo"
                  className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background"
                >
                  {envoiImage ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : f.image ? (
                    <img src={f.image} alt="Logo" className="h-full w-full object-contain" />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-muted-foreground" />
                  )}
                </button>
                <Button type="button" variant="outline" size="sm" onClick={() => fichier.current?.click()} disabled={occupe}>
                  {f.image ? "Changer le logo" : "Ajouter le logo"}
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Champ id="name" label="Opérateur">
                  <Select value={f.name} onValueChange={(name) => change({ name })} disabled={occupe}>
                    <SelectTrigger id="name" className="w-full">
                      <SelectValue placeholder="Choisir" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(RESEAUX).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Champ>
                <Champ id="public_name" label="Nom vu par le client">
                  <Input id="public_name" value={f.public_name} onChange={(e) => change({ public_name: e.target.value })} placeholder="WAVE CI" required disabled={occupe} />
                </Champ>
                <div className="grid grid-cols-2 gap-4">
                  <Champ id="country_code" label="Pays">
                    <Input id="country_code" value={f.country_code} onChange={(e) => change({ country_code: e.target.value })} placeholder="ci" required disabled={occupe} />
                  </Champ>
                  <Champ id="indication" label="Indicatif">
                    <Input id="indication" value={f.indication} onChange={(e) => change({ indication: e.target.value })} placeholder="225" inputMode="numeric" required disabled={occupe} />
                  </Champ>
                </div>
                <Champ id="placeholder" label="Exemple de numéro">
                  <Input id="placeholder" value={f.placeholder} onChange={(e) => change({ placeholder: e.target.value })} placeholder="07XXXXXXXX" disabled={occupe} />
                </Champ>
              </div>
            </Section>

            <Section
              titre="Dépôt"
              action={
                <Switch aria-label="Dépôt ouvert" checked={f.active_for_deposit} onCheckedChange={(v) => change({ active_for_deposit: v })} disabled={occupe} />
              }
            >
              <Champ id="deposit_api" label="API">
                <Select value={f.deposit_api} onValueChange={(v) => change({ deposit_api: v })} disabled={occupe}>
                  <SelectTrigger id="deposit_api" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {choixApi(f.deposit_api).map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Champ>

              <Choix
                titre="Comment le client paie ?"
                colonnes="sm:grid-cols-3"
                value={f.payment_mode}
                onChange={(payment_mode) => change({ payment_mode })}
                options={[
                  { value: "link", label: "Par lien", aide: "Il ouvre un lien et paie", icone: Link2 },
                  { value: "agent", label: "Agent ou marchand", aide: "Ni lien ni code USSD", icone: Store },
                  { value: "ussd", label: "Code USSD", aide: "Il compose le code", icone: Hash },
                ]}
              />
              {f.payment_mode === "link" && (
                <Champ id="payment_link" label="Lien de paiement" aide="Le montant est ajouté tout seul à la fin. Pour le placer ailleurs, écrivez {amount} dans le lien.">
                  <Input id="payment_link" type="url" inputMode="url" value={f.payment_link || ""} onChange={(e) => change({ payment_link: e.target.value })} placeholder="https://pay.wave.com/m/..." disabled={occupe} />
                </Champ>
              )}
              {f.payment_mode === "ussd" && (
                <Champ
                  id="ussd_code"
                  label="Code USSD"
                  aide={
                    codeFourni && !f.ussd_code
                      ? "Vide : AutoPayer donne le code. {amount} sera remplacé par le montant."
                      : f.ussd_code?.includes("{amount}")
                        ? `Pour 1 000 F, le client voit : ${f.ussd_code.replaceAll("{amount}", "1000")}`
                        : "Écrivez {amount} là où le montant doit aller. Sinon, le client devra le taper lui-même."
                  }
                >
                  <Input id="ussd_code" value={f.ussd_code || ""} onChange={(e) => change({ ussd_code: e.target.value })} placeholder="*155*2*1*0100000000*{amount}#" className="font-mono" disabled={occupe} />
                </Champ>
              )}

              <Choix
                titre="Combien on recharge ?"
                colonnes="sm:grid-cols-2"
                value={montantRecuPossible ? f.credit_mode : "fees"}
                onChange={(credit_mode) => change({ credit_mode })}
                options={[
                  {
                    value: "received",
                    label: "Le montant reçu",
                    aide: montantRecuPossible ? "On recharge exactement ce qui arrive" : "Seulement avec SUPER PRO",
                    icone: Wallet,
                    bloque: !montantRecuPossible,
                  },
                  { value: "fees", label: "On paie les frais", aide: "Le client reçoit tout le montant choisi", icone: Percent },
                ]}
              />
              {(f.credit_mode === "fees" || !montantRecuPossible) && (
                <div className="space-y-4">
                  <Champ id="frais" label="Frais du réseau à notre charge" aide={frais === "aucun" ? undefined : "On demande au client le montant moins ces frais, et on recharge le montant complet."}>
                    <Select
                      value={frais}
                      onValueChange={(v) => change({ reduce_fee: v === "pourcentage", fee_slice_enabled: v === "paliers" })}
                      disabled={occupe}
                    >
                      <SelectTrigger id="frais" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="aucun">Aucun frais</SelectItem>
                        <SelectItem value="pourcentage">Un pourcentage</SelectItem>
                        <SelectItem value="paliers">Selon le montant</SelectItem>
                      </SelectContent>
                    </Select>
                  </Champ>
                  {frais === "pourcentage" && (
                    <Champ id="fee_payin" label="Frais (%)">
                      <Input id="fee_payin" type="number" step="0.01" min="0" max="100" value={f.fee_payin ?? ""} onChange={(e) => change({ fee_payin: e.target.value as unknown as number })} required disabled={occupe} />
                    </Champ>
                  )}
                  {frais === "paliers" && (
                    <div className="grid grid-cols-2 gap-4">
                      <Champ id="seuil" label="Seuil (F)">
                        <Input id="seuil" type="number" min="1" value={f.fee_slice_threshold ?? ""} onChange={(e) => change({ fee_slice_threshold: e.target.value as unknown as number })} required disabled={occupe} />
                      </Champ>
                      <Champ id="bas" label="% jusqu'au seuil">
                        <Input id="bas" type="number" step="0.01" min="0" max="100" value={f.fee_slice_low_percent ?? ""} onChange={(e) => change({ fee_slice_low_percent: e.target.value })} required disabled={occupe} />
                      </Champ>
                      <Champ id="haut" label="% au-dessus">
                        <Input id="haut" type="number" step="0.01" min="0" max="100" value={f.fee_slice_high_percent ?? ""} onChange={(e) => change({ fee_slice_high_percent: e.target.value })} required disabled={occupe} />
                      </Champ>
                      <Champ id="fixe" label="+ montant fixe (F)">
                        <Input id="fixe" type="number" min="0" value={f.fee_slice_fixed ?? ""} onChange={(e) => change({ fee_slice_fixed: e.target.value as unknown as number })} required disabled={occupe} />
                      </Champ>
                    </div>
                  )}
                </div>
              )}

              <Champ id="deposit_message" label="Message au client">
                <Textarea id="deposit_message" rows={2} value={f.deposit_message || ""} onChange={(e) => change({ deposit_message: e.target.value })} disabled={occupe} />
              </Champ>
            </Section>

            <Section
              titre="Retrait"
              action={
                <Switch aria-label="Retrait ouvert" checked={f.active_for_with} onCheckedChange={(v) => change({ active_for_with: v })} disabled={occupe} />
              }
            >
              <Champ id="withdrawal_api" label="API">
                <Select value={f.withdrawal_api} onValueChange={(v) => change({ withdrawal_api: v })} disabled={occupe}>
                  <SelectTrigger id="withdrawal_api" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {choixApi(f.withdrawal_api).map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Champ>
              {f.name === "wave" && (
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="customer_pay_fee">Le client paie les frais Wave</Label>
                  <Switch id="customer_pay_fee" checked={f.customer_pay_fee} onCheckedChange={(v) => change({ customer_pay_fee: v })} disabled={occupe} />
                </div>
              )}
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="manual_processing">Payer les retraits à la main</Label>
                <Switch id="manual_processing" checked={f.manual_processing} onCheckedChange={(v) => change({ manual_processing: v })} disabled={occupe} />
              </div>
              <Champ id="withdrawal_message" label="Message au client">
                <Textarea id="withdrawal_message" rows={2} value={f.withdrawal_message || ""} onChange={(e) => change({ withdrawal_message: e.target.value || null })} disabled={occupe} />
              </Champ>
            </Section>

            <Section titre="Autre">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="otp_required">Demander un code OTP au client</Label>
                <Switch id="otp_required" checked={f.otp_required} onCheckedChange={(v) => change({ otp_required: v })} disabled={occupe} />
              </div>
            </Section>
          </div>

          <div className="flex gap-2 border-t bg-background p-4 sm:justify-end sm:px-6">
            <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={() => onOpenChange(false)} disabled={occupe}>
              Annuler
            </Button>
            <Button type="submit" className="flex-1 sm:flex-none" disabled={occupe}>
              {occupe && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
