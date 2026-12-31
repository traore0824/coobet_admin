import type React from "react"

export function EntetePage({ titre, sousTitre, children }: { titre: string; sousTitre: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{titre}</h2>
        <p className="text-sm text-muted-foreground">{sousTitre}</p>
      </div>
      {children}
    </div>
  )
}
