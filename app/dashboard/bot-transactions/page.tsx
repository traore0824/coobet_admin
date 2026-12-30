"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useBotTransactions, useCheckBotTransactionStatus, type BotTransaction, type BotTransactionFilters } from "@/hooks/useBotTransactions"
import { useNetworks } from "@/hooks/useNetworks"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Plus, Search, RefreshCw, Copy } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "react-hot-toast"
import { CreateBotTransactionDialog } from "@/components/create-bot-transaction-dialog"
import { ChangeBotStatusDialog } from "@/components/change-bot-status-dialog"

export default function BotTransactionsPage() {
  const [filters, setFilters] = useState<BotTransactionFilters>({
    page: 1,
    page_size: 10,
  })

  const { data: transactionsData, isLoading } = useBotTransactions(filters)
  const { data: networks } = useNetworks()
  const queryClient = useQueryClient()
  const checkStatus = useCheckBotTransactionStatus()

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusResponse, setStatusResponse] = useState<{ status: string; message?: string } | null>(null)
  const [selectedTransaction, setSelectedTransaction] = useState<BotTransaction | null>(null)

  const handleChangeStatus = (transaction: BotTransaction) => {
    setSelectedTransaction(transaction)
    setStatusDialogOpen(true)
  }

  const handleCheckStatus = (transaction: BotTransaction) => {
    checkStatus.mutate(transaction.reference, {
      onSuccess: (data) => {
        setStatusResponse({ status: data.status, message: data.message })
        queryClient.invalidateQueries({ queryKey: ["bot-transactions"] })
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.detail || "Erreur lors de la vérification du statut")
      }
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "accept":
      case "success":
        return "default" // Green (success)
      case "error":
      case "reject":
      case "fail":
      case "failed":
        return "destructive" // Red (error)
      case "pending":
        return "secondary" // Gray/neutral
      case "init_payment":
        return "outline" // Processing
      case "timeout":
        return "outline" // Border only
      default:
        return "secondary" // Default fallback
    }
  }

  const getStatusLabel = (status: string): string => {
    switch (status.toLowerCase()) {
      case "accept":
      case "success":
        return "Accepté"
      case "error":
      case "reject":
      case "fail":
      case "failed":
        return "Erreur"
      case "pending":
        return "En attente"
      case "init_payment":
        return "En traitement"
      case "timeout":
        return "Expiré"
      default:
        return status
    }
  }

  const getTypeTransLabel = (type: string): string => {
    switch (type.toLowerCase()) {
      case "deposit":
        return "Dépôt"
      case "withdrawal":
        return "Retrait"
      case "disbursements":
        return "Décaissements"
      case "reward":
        return "Récompense"
      default:
        return type
    }
  }

  const getTypeTransColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "deposit":
        return "default" // Green/primary
      case "withdrawal":
        return "secondary" // Gray
      case "disbursements":
        return "outline" // Border
      case "reward":
        return "outline" // Border
      default:
        return "secondary"
    }
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copié dans le presse-papiers")
    } catch (error) {
      toast.error("Erreur lors de la copie")
    }
  }

  const getNetworkName = (networkId: number | null) => {
    if (!networkId) return "-"
    const networksList = networks?.results || []
    return networksList.find((n) => n.id === networkId)?.public_name || "-"
  }

  const displayValue = (value: string | number | null | undefined): string => {
    if (value === null || value === undefined || value === "") return "-"
    return String(value)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Transactions Bot</h2>
          <p className="text-muted-foreground">Gérez les dépôts et retraits des bots</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Créer Bot Transaction
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
          <CardDescription>Rechercher et filtrer les bot transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="search">Rechercher Référence</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Rechercher par référence..."
                  value={filters.search || ""}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined, page: 1 })}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type de Transaction</Label>
              <Select
                value={filters.type_trans || "all"}
                onValueChange={(value) => setFilters({ ...filters, type_trans: value === "all" ? undefined : value, page: 1 })}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les Types</SelectItem>
                  <SelectItem value="deposit">Dépôt</SelectItem>
                  <SelectItem value="withdrawal">Retrait</SelectItem>
                  <SelectItem value="disbursements">Décaissements</SelectItem>
                  <SelectItem value="reward">Récompense</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select
                value={filters.status || "all"}
                onValueChange={(value) => setFilters({ ...filters, status: value === "all" ? undefined : value, page: 1 })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les Statuts</SelectItem>
                  <SelectItem value="init_payment">En attente</SelectItem>
                  <SelectItem value="accept">Accepté</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                  <SelectItem value="pending">En cours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select
                value={filters.source || "all"}
                onValueChange={(value) => setFilters({ ...filters, source: value === "all" ? undefined : value, page: 1 })}
              >
                <SelectTrigger id="source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les Sources</SelectItem>
                  <SelectItem value="web">Web</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="bot">Bot</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="network">Réseau</Label>
              <Select
                value={filters.network?.toString() || "all"}
                onValueChange={(value) =>
                  setFilters({ ...filters, network: value === "all" ? undefined : Number.parseInt(value), page: 1 })
                }
              >
                <SelectTrigger id="network">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les Réseaux</SelectItem>
                  {(networks?.results || []).map((network) => (
                    <SelectItem key={network.id} value={network.id.toString()}>
                      {network.public_name}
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
          <CardTitle>Liste des Transactions Bot</CardTitle>
          <CardDescription>Total : {transactionsData?.count || 0} transactions bot</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : transactionsData && transactionsData.results.length > 0 ? (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Référence</TableHead>
                    <TableHead>ID Pari</TableHead>
                    <TableHead>App</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Réseau</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Créé</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactionsData.results.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs">{displayValue(transaction.reference)}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleCopy(transaction.reference)}
                            title="Copier la référence"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{displayValue(transaction.user_app_id)}</Badge>
                          {transaction.user_app_id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => handleCopy(transaction.user_app_id!)}
                              title="Copier l'ID pari"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {transaction.app_details?.name || displayValue(transaction.app)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getTypeTransColor(transaction.type_trans || "")}>
                          {getTypeTransLabel(transaction.type_trans || "")}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{displayValue(transaction.amount)} FCFA</TableCell>
                      <TableCell>{displayValue(transaction.phone_number)}</TableCell>
                      <TableCell>{getNetworkName(transaction.network)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(transaction.status)}>
                          {getStatusLabel(transaction.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {transaction.source ? (
                          <Badge variant="outline">{displayValue(transaction.source)}</Badge>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{new Date(transaction.created_at).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          {(transaction.status === "pending" || transaction.status === "error" || transaction.status === "init_payment") && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCheckStatus(transaction)}
                              disabled={checkStatus.isPending}
                              title="Vérifier le statut"
                            >
                              {checkStatus.isPending ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  Vérification...
                                </>
                              ) : (
                                <>
                                  <RefreshCw className="h-4 w-4 mr-2" />
                                  Vérifier le statut
                                </>
                              )}
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => handleChangeStatus(transaction)}>
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Changer Statut
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Page {filters.page} sur {Math.ceil((transactionsData?.count || 0) / (filters.page_size || 10))}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
                    disabled={!transactionsData?.previous}
                  >
                    Précédent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
                    disabled={!transactionsData?.next}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">Aucune transaction bot trouvée</div>
          )}
        </CardContent>
      </Card>

      <CreateBotTransactionDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
      <ChangeBotStatusDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        transaction={selectedTransaction}
      />


      <Dialog open={!!statusResponse} onOpenChange={() => setStatusResponse(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Résultat de la vérification</DialogTitle>
            <DialogDescription>
              Statut de la transaction bot vérifié avec succès
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <div>
                <strong>Statut:</strong> <Badge variant={getStatusColor(statusResponse?.status || "")}>
                  {getStatusLabel(statusResponse?.status || "")}
                </Badge>
              </div>
              {statusResponse?.message && (
                <div>
                  <strong>Message:</strong> {statusResponse.message}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setStatusResponse(null)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
