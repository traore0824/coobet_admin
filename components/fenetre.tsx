"use client"

import type React from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** Fenêtre de formulaire : plein écran sur téléphone, titre et boutons toujours visibles. */
export function Fenetre({
  open,
  onOpenChange,
  titre,
  description,
  onSubmit,
  occupe,
  bouton = "Enregistrer",
  bloque,
  danger,
  petite,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  titre: string
  description: string
  onSubmit: () => void
  occupe: boolean
  bouton?: string
  bloque?: boolean
  danger?: boolean
  petite?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !occupe && onOpenChange(v)}>
      <DialogContent
        className={cn(
          "flex w-full flex-col gap-0 overflow-hidden p-0",
          petite
            ? "max-h-[90dvh] max-w-[calc(100%-2rem)] rounded-lg sm:max-w-md"
            : "h-dvh max-h-dvh max-w-full rounded-none sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-lg",
        )}
      >
        <DialogHeader className="border-b px-4 py-4 pr-12 text-left sm:px-6">
          <DialogTitle>{titre}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-muted/30 p-4 sm:p-6">{children}</div>
          <div className="flex gap-2 border-t bg-background p-4 sm:justify-end sm:px-6">
            <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={() => onOpenChange(false)} disabled={occupe}>
              Annuler
            </Button>
            <Button type="submit" variant={danger ? "destructive" : "default"} className="flex-1 sm:flex-none" disabled={occupe || bloque}>
              {occupe && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {bouton}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function Section({ titre, action, children }: { titre: string; action?: React.ReactNode; children?: React.ReactNode }) {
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

export function Champ({ id, label, aide, children }: { id: string; label: string; aide?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {aide && <p className="text-xs text-muted-foreground">{aide}</p>}
    </div>
  )
}

export function Interrupteur({
  id,
  label,
  aide,
  checked,
  onChange,
  disabled,
}: {
  id: string
  label: string
  aide?: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <Label htmlFor={id}>{label}</Label>
        {aide && <p className="text-xs text-muted-foreground">{aide}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} />
    </div>
  )
}

export function Choix<T extends string>({
  titre,
  options,
  value,
  onChange,
  colonnes,
}: {
  titre: string
  options: { value: T; label: string; aide?: string; icone: React.ElementType; bloque?: boolean }[]
  value: T
  onChange: (v: T) => void
  colonnes?: string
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
                {o.aide && <span className="block text-xs text-muted-foreground">{o.aide}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
