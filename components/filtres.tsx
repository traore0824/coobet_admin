"use client"

import { Loader2, Search } from "lucide-react"
import type React from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function Recherche({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input aria-label="Rechercher" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="pl-9" />
    </div>
  )
}

/** Liste déroulante dont la première ligne (« Tous… ») enlève le filtre. */
export function Filtre({
  label,
  tous,
  value,
  options,
  onChange,
}: {
  label: string
  tous: string
  value?: string
  options: { value: string; label: string }[]
  onChange: (v: string | undefined) => void
}) {
  return (
    <Select value={value ?? "all"} onValueChange={(v) => onChange(v === "all" ? undefined : v)}>
      <SelectTrigger aria-label={label} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{tous}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Chargement, erreur ou liste vide ; sinon le contenu. */
export function EtatListe({
  chargement,
  erreur,
  vide,
  texteVide,
  children,
}: {
  chargement: boolean
  erreur: boolean
  vide: boolean
  texteVide: string
  children: React.ReactNode
}) {
  if (chargement) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }
  if (erreur) return <p className="py-12 text-center text-sm text-destructive">La liste n&apos;a pas pu être chargée. Rechargez la page.</p>
  if (vide) return <p className="py-12 text-center text-sm text-muted-foreground">{texteVide}</p>
  return <>{children}</>
}
