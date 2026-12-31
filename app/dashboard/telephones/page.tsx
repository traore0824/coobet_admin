"use client"

import { useState } from "react"
import { PAGE_SIZE, useTelephones, useDeleteTelephone, type Telephone, type phoneParams } from "@/hooks/useTelephones"
import { useNetworks } from "@/hooks/useNetworks"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, Pencil, Trash2, Search, MoreVertical } from "lucide-react"
import { TelephoneDialog } from "@/components/telephone-dialog"
import { CopyButton } from "@/components/copy-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function TelephonesPage() {
  const [filters, setFilters] = useState<phoneParams>({})
  const { data: telephonesData, isLoading, isPlaceholderData } = useTelephones(filters)
  const telephones = telephonesData?.results
  const page = filters.page || 1
  const totalPages = Math.max(1, Math.ceil((telephonesData?.count || 0) / PAGE_SIZE))
  const setPage = (next: number) => setFilters({ ...filters, page: next })
  const { data: networks } = useNetworks()
  const deleteTelephone = useDeleteTelephone()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTelephone, setSelectedTelephone] = useState<Telephone | undefined>()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [telephoneToDelete, setTelephoneToDelete] = useState<Telephone | null>(null)

  const handleEdit = (telephone: Telephone) => {
    setSelectedTelephone(telephone)
    setDialogOpen(true)
  }

  const handleCreate = () => {
    setSelectedTelephone(undefined)
    setDialogOpen(true)
  }

  const handleDelete = (telephone: Telephone) => {
    setTelephoneToDelete(telephone)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (telephoneToDelete) {
      deleteTelephone.mutate(telephoneToDelete.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          setTelephoneToDelete(null)
        },
      })
    }
  }

  const getNetworkName = (networkId: number) => {
    return networks?.find((n) => n.id === networkId)?.public_name || "Unknown"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Téléphones</h2>
          <p className="text-muted-foreground">Gérez les numéros de téléphone des utilisateurs</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter un Téléphone
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Rechercher et filtrer les téléphones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="search">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Rechercher par numéro..."
                  value={filters.search || ""}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined, page: 1 })}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="network">Réseau</Label>
              <Select
                value={filters.network ? String(filters.network) : "all"}
                onValueChange={(v) => setFilters({ ...filters, network: v === "all" ? undefined : Number(v), page: 1 })}
              >
                <SelectTrigger id="network">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les réseaux</SelectItem>
                  {networks?.map((n) => (
                    <SelectItem key={n.id} value={String(n.id)}>
                      {n.public_name}
                    </SelectItem>
                  ))}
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
              <CardTitle>Liste des Téléphones</CardTitle>
              <CardDescription>Total : {telephonesData?.count || 0} téléphones</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : telephones && telephones.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Numéro de Téléphone</TableHead>
                      <TableHead>Réseau</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {telephones.map((telephone, index) => (
                      <TableRow key={telephone.id}>
                        <TableCell className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{telephone.phone}</Badge>
                            <CopyButton value={telephone.phone} />
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">{getNetworkName(telephone.network)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{new Date(telephone.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(telephone)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDelete(telephone)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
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

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-muted-foreground">
                  Page {page} sur {totalPages}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1 || isPlaceholderData}>
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={!telephonesData?.next || isPlaceholderData}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">Aucun téléphone trouvé</div>
          )}
        </CardContent>
      </Card>

      <TelephoneDialog open={dialogOpen} onOpenChange={setDialogOpen} telephone={selectedTelephone} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Ceci supprimera définitivement le téléphone "{telephoneToDelete?.phone}". Cette action ne peut pas être annulée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              {deleteTelephone.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Suppression...
                </>
              ) : (
                "Supprimer"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
