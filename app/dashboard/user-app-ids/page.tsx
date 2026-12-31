"use client"

import { useState } from "react"
import { PAGE_SIZE, useUserAppIds, useDeleteUserAppId, type UserAppId, type UserAppIdFilters } from "@/hooks/useUserAppIds"
import { usePlatforms } from "@/hooks/usePlatforms"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, Pencil, Trash2, Search, MoreVertical } from "lucide-react"
import { UserAppIdDialog } from "@/components/user-app-id-dialog"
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

export default function UserAppIdsPage() {
  const [filters, setFilters] = useState<UserAppIdFilters>({})
  const { data: userAppIdsData, isLoading, isPlaceholderData } = useUserAppIds(filters)
  const userAppIds = userAppIdsData?.results
  const page = filters.page || 1
  const totalPages = Math.max(1, Math.ceil((userAppIdsData?.count || 0) / PAGE_SIZE))
  const setPage = (next: number) => setFilters({ ...filters, page: next })
  const { data: platforms } = usePlatforms({})
  const deleteUserAppId = useDeleteUserAppId()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedUserAppId, setSelectedUserAppId] = useState<UserAppId | undefined>()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userAppIdToDelete, setUserAppIdToDelete] = useState<UserAppId | null>(null)

  const handleEdit = (userAppId: UserAppId) => {
    setSelectedUserAppId(userAppId)
    setDialogOpen(true)
  }

  const handleCreate = () => {
    setSelectedUserAppId(undefined)
    setDialogOpen(true)
  }

  const handleDelete = (userAppId: UserAppId) => {
    setUserAppIdToDelete(userAppId)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (userAppIdToDelete) {
      deleteUserAppId.mutate(userAppIdToDelete.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          setUserAppIdToDelete(null)
        },
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">IDs Utilisateur App</h2>
          <p className="text-muted-foreground">Gérez les identifiants d'application utilisateur</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter ID Utilisateur App
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Rechercher et filtrer les IDs utilisateur app</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="search">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Rechercher par ID utilisateur app..."
                  value={filters.search || ""}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined, page: 1 })}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="app_name">Plateforme</Label>
              <Select
                value={filters.app_name || "all"}
                onValueChange={(value) =>
                  setFilters({ ...filters, app_name: value === "all" ? undefined : value, page: 1 })
                }
              >
                <SelectTrigger id="app_name">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les Plateformes</SelectItem>
                  {platforms?.map((platform) => (
                    <SelectItem key={platform.id} value={platform.id}>
                      {platform.name}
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
              <CardTitle>Liste des IDs Utilisateur App</CardTitle>
              <CardDescription>Total : {userAppIdsData?.count || 0} IDs utilisateur app</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : userAppIds && userAppIds.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID Utilisateur App</TableHead>
                      <TableHead>Nom de l'App</TableHead>
                      <TableHead>Crée le</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userAppIds.map((userAppId, index) => (
                      <TableRow key={userAppId.id}>
                        <TableCell className="text-foreground">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-mono">{userAppId.user_app_id}</Badge>
                            <CopyButton value={userAppId.user_app_id} className="h-7 w-7" />
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {userAppId.app_details?.name || userAppId.app_name || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{new Date(userAppId.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(userAppId)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDelete(userAppId)} className="text-destructive">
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
                    disabled={!userAppIdsData?.next || isPlaceholderData}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">Aucun ID utilisateur app trouvé</div>
          )}
        </CardContent>
      </Card>

      <UserAppIdDialog open={dialogOpen} onOpenChange={setDialogOpen} userAppId={selectedUserAppId} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Ceci supprimera définitivement l'ID utilisateur app "{userAppIdToDelete?.user_app_id}". Cette action ne peut pas être annulée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              {deleteUserAppId.isPending ? (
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
