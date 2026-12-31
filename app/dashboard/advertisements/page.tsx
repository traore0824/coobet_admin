"use client"

import { useState } from "react"
import { useAdvertisements, type AdvertisementFilters, useDeleteAdvertisement, type Advertisement } from "@/hooks/useAdvertisements"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, Search, Edit, Trash2, MoreVertical } from "lucide-react"
import { AdvertisementDialog } from "@/components/advertisement-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { useConfirm } from "@/hooks/use-confirm"

export default function AdvertisementsPage() {
  const [filters, setFilters] = useState<AdvertisementFilters>({
    page: 1,
    page_size: 10,
  })
  const { data: advertisementsData, isLoading } = useAdvertisements(filters)
  const deleteAdvertisement = useDeleteAdvertisement()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null)

  const advertisements = advertisementsData?.results || []

  const handleCreate = () => {
    setSelectedAd(null)
    setDialogOpen(true)
  }

  const handleEdit = (ad: Advertisement) => {
    setSelectedAd(ad)
    setDialogOpen(true)
  }

  const { confirm, confirmDialog } = useConfirm()
  const handleDelete = async (id: number) => {
    if (await confirm({ title: "Supprimer cette publicité ?" })) {
      deleteAdvertisement.mutate(id)
    }
  }

  const getImageUrl = (url: string) => {
    if (!url) return ""
    if (url.startsWith("http")) return url
    return `https://api.zefast.net${url.startsWith("/") ? "" : "/"}${url}`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Annonces
          </h2>
          <p className="text-muted-foreground">Gérez les annonces de la plateforme</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter Annonce
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Filtrer les annonces</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="enable">Statut</Label>
              <Select
                value={filters.enable === undefined ? "all" : filters.enable ? "enabled" : "disabled"}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    enable: value === "all" ? undefined : value === "enabled",
                    page: 1,
                  })
                }
              >
                <SelectTrigger id="enable">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="enabled">Actif</SelectItem>
                  <SelectItem value="disabled">Inactif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle>Liste des Annonces</CardTitle>
              <CardDescription>
                Total : {advertisementsData?.count || 0} annonces
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : advertisements && advertisements.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Image</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {advertisements.map((ad, index) => (
                      <TableRow key={ad.id}>
                        <TableCell className="font-medium text-foreground">{ad.id}</TableCell>
                        <TableCell>
                          <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-border">
                            <Image
                              src={getImageUrl(ad.image)}
                              alt={`Publicité ${ad.id}`}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={ad.enable ? "default" : "secondary"} className="font-medium">
                            {ad.enable ? "Actif" : "Inactif"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {ad.created_at
                            ? new Date(ad.created_at).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(ad)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(ad.id)}
                                className="text-destructive"
                                disabled={deleteAdvertisement.isPending}
                              >
                                {deleteAdvertisement.isPending && deleteAdvertisement.variables === ad.id ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="mr-2 h-4 w-4" />
                                )}
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {advertisementsData && (advertisementsData.next || advertisementsData.previous) && (
                <div className="flex items-center justify-between pt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {filters.page || 1} sur {Math.ceil((advertisementsData.count || 0) / (filters.page_size || 10))}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
                      disabled={!advertisementsData.previous}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
                      disabled={!advertisementsData.next}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">Aucune annonce trouvée</div>
          )}
        </CardContent>
      </Card>

      <AdvertisementDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setSelectedAd(null)
        }}
        advertisement={selectedAd}
      />
      {confirmDialog}
    </div>
  )
}

