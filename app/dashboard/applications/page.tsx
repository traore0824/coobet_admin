"use client"

import { useApplications } from "@/hooks/useApplications"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Copy, Download, Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"

export default function ApplicationsPage() {
  const { data: applications, isLoading, isError } = useApplications()

  const copier = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Lien copié")
    } catch {
      toast.error("Échec de la copie")
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Applications</h2>
        <p className="text-muted-foreground">Téléchargez les applications Android ou copiez leur lien pour l'envoyer</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <div className="text-center py-8 text-destructive">La liste des applications n'a pas pu être lue. Rechargez la page.</div>
      ) : applications && applications.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {applications.map((app) => (
            <Card key={app.url}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{app.nom}</CardTitle>
                  {app.version && <Badge variant="outline">Version {app.version}</Badge>}
                </div>
                <CardDescription>{app.pour}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground break-all">{app.url}</p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <a href={app.url} target="_blank" rel="noopener noreferrer">
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </a>
                  </Button>
                  <Button variant="outline" onClick={() => copier(app.url)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copier le lien
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          Aucune application : ajoutez le lien de téléchargement APK dans Paramètres.
        </div>
      )}
    </div>
  )
}
