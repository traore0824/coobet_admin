"use client"

import { useState } from "react"
import { Loader2, Send, User, Users } from "lucide-react"
import { useSendNotification } from "@/hooks/useNotifications"
import { useNormalUsers } from "@/hooks/useNormalUsers"
import { useDebounced } from "@/hooks/useDebounced"
import { Confirmer } from "@/components/confirmer"
import { EntetePage } from "@/components/entete-page"
import { Champ, Choix, Section } from "@/components/fenetre"
import { Recherche } from "@/components/filtres"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface Client {
  id: string
  first_name: string
  last_name: string
  email: string
  phone?: string | null
}
const nom = (c: Client) => `${c.first_name ?? ""} ${c.last_name ?? ""}`.trim() || c.email || c.phone || "Client"

export default function ExpeditionNotificationPage() {
  const envoyer = useSendNotification()
  const [cible, setCible] = useState<"tous" | "un">("tous")
  const [client, setClient] = useState<Client | null>(null)
  const [texte, setTexte] = useState("")
  const [titre, setTitre] = useState("")
  const [contenu, setContenu] = useState("")
  const [confirmer, setConfirmer] = useState(false)
  const { data, isFetching } = useNormalUsers({ search: useDebounced(texte.trim()) || undefined })
  const clients: Client[] = data?.results ?? []
  const pret = Boolean(titre.trim() && contenu.trim() && (cible === "tous" || client))

  const expedier = () => {
    setConfirmer(false)
    envoyer.mutate(
      { title: titre.trim(), content: contenu.trim(), user_id: cible === "un" && client ? client.id : undefined },
      {
        onSuccess: () => {
          setTitre("")
          setContenu("")
        },
      },
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <EntetePage titre="Expédition de notification" sousTitre="Envoyer un message aux clients" />
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (!pret) return
          if (cible === "tous") setConfirmer(true)
          else expedier()
        }}
      >
        <Section titre="Destinataires">
          <Choix
            titre="À qui ?"
            colonnes="grid-cols-2"
            value={cible}
            onChange={setCible}
            options={[
              { value: "tous", label: "Tous les clients", icone: Users },
              { value: "un", label: "Un client", icone: User },
            ]}
          />
          {cible === "un" &&
            (client ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{nom(client)}</p>
                  <p className="truncate text-xs text-muted-foreground">{client.phone || client.email}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setClient(null)}>
                  Changer
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Recherche value={texte} onChange={setTexte} placeholder="Nom, email ou téléphone" />
                <ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
                  {clients.map((c) => (
                    <li key={c.id}>
                      <button type="button" className="w-full p-3 text-left hover:bg-muted" onClick={() => setClient(c)}>
                        <span className="block truncate text-sm font-medium">{nom(c)}</span>
                        <span className="block truncate text-xs text-muted-foreground">{c.phone || c.email}</span>
                      </button>
                    </li>
                  ))}
                  {!clients.length && <li className="p-4 text-center text-sm text-muted-foreground">{isFetching ? "Recherche…" : "Aucun client trouvé"}</li>}
                </ul>
              </div>
            ))}
        </Section>

        <Section titre="Message">
          <Champ id="titre" label="Titre">
            <Input id="titre" value={titre} onChange={(e) => setTitre(e.target.value)} required />
          </Champ>
          <Champ id="contenu" label="Texte">
            <Textarea id="contenu" rows={5} value={contenu} onChange={(e) => setContenu(e.target.value)} required />
          </Champ>
        </Section>

        <Button type="submit" className="w-full" disabled={!pret || envoyer.isPending}>
          {envoyer.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
          Envoyer
        </Button>
      </form>
      <Confirmer open={confirmer} onClose={() => setConfirmer(false)} titre="Envoyer à tous les clients ?" bouton="Envoyer à tous" onConfirmer={expedier}>
        « {titre} » partira tout de suite. On ne peut pas annuler un message envoyé.
      </Confirmer>
    </div>
  )
}
