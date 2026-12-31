"use client"

import { useState } from "react"
import { useDebounced } from "@/hooks/useDebounced"
import { useUsers, useBlockUnblockUser, type User } from "@/hooks/useUsers"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { KeyRound, Loader2, Search, ShieldAlert, ShieldCheck } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CopyButton } from "@/components/copy-button"
import { ClientPasswordDialog } from "@/components/client-password-dialog"
import { Button } from "@/components/ui/button"

const PAGE_SIZE = 20

export default function UsersPage() {
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounced(search)
  const [isBlock, setIsBlock] = useState<string>("all")

  const params = {
    search: debouncedSearch || undefined,
    page,
    page_size: PAGE_SIZE,
    is_block: isBlock === "all" ? undefined : isBlock === "blocked",
  }

  const { data: usersData, isLoading, isPlaceholderData } = useUsers(params)
  const totalPages = Math.max(1, Math.ceil((usersData?.count || 0) / PAGE_SIZE))
  const users = usersData?.results || []

  const [loadingUserId, setLoadingUserId] = useState<string | null>(null)
  const [passwordUser, setPasswordUser] = useState<User | null>(null)
  const blockUnblockMutation = useBlockUnblockUser()

  const handleToggleBlock = (user: User) => {
    setLoadingUserId(user.id)
    blockUnblockMutation.mutate({ userId: user.id, isBlocked: user.is_block }, {
      onSuccess: () => {
        setLoadingUserId(null)
      },
      onError: () => {
        setLoadingUserId(null)
      }
    })
  }


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Utilisateurs</h2>
        <p className="text-muted-foreground">Gérez les utilisateurs normaux</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Rechercher et filtrer les utilisateurs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="search">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Rechercher par nom, email ou téléphone..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select value={isBlock} onValueChange={(value) => {
                setIsBlock(value)
                setPage(1)
              }}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les Utilisateurs</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="blocked">Bloqué</SelectItem>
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
              <CardTitle>Liste des Utilisateurs</CardTitle>
              <CardDescription>Total : {usersData?.count || 0} utilisateurs</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom d'utilisateur</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Code de Parrainage</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Inscrit le</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user, index) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.username}</TableCell>
                      <TableCell className="text-foreground">
                        {user.first_name} {user.last_name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{user.phone || "-"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {user.referral_code || "-"}
                          </Badge>
                          {user.referral_code && <CopyButton value={user.referral_code} />}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Badge variant={user.is_block ? "destructive" : "default"} className="font-medium">
                            {user.is_block ? "Bloqué" : "Actif"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(user.date_joined).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {!user.is_staff && !user.is_superuser && !user.is_supperuser && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPasswordUser(user)}
                            className="h-8 px-3 mr-2 text-xs font-semibold"
                          >
                            <KeyRound className="h-3 w-3 mr-1" />
                            Mot de passe
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleBlock(user)}
                          disabled={loadingUserId !== null}
                          className={`h-8 px-3 text-xs font-semibold transition-all duration-200 ${
                            user.is_block
                              ? "border-emerald-500/30 text-emerald-600 hover:bg-emerald-50/50 hover:text-emerald-700 hover:border-emerald-500 dark:hover:bg-emerald-950/20"
                              : "border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive hover:border-destructive dark:hover:bg-destructive/10"
                          }`}
                        >
                          {loadingUserId === user.id ? (
                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          ) : user.is_block ? (
                            <ShieldCheck className="h-3 w-3 mr-1" />
                          ) : (
                            <ShieldAlert className="h-3 w-3 mr-1" />
                          )}
                          {user.is_block ? "Débloquer" : "Bloquer"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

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
                    disabled={!usersData?.next || isPlaceholderData}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">Aucun utilisateur trouvé</div>
          )}
        </CardContent>
      </Card>
      {passwordUser && (
        <ClientPasswordDialog key={passwordUser.id} user={passwordUser} onClose={() => setPasswordUser(null)} />
      )}
    </div>
  )
}

