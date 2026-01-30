"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Package, AlertTriangle, CheckCircle2, RefreshCw, Loader2, Plus, Minus } from "lucide-react"
import { getInventory, updateInventoryItem, type InventoryItem } from "@/lib/actions"

export function InventorySection() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [updatingItem, setUpdatingItem] = useState<string | null>(null)

  async function loadData() {
    setIsLoading(true)
    try {
      const data = await getInventory()
      setInventory(data)
    } catch (error) {
      console.error("Error loading inventory:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 0) return
    setUpdatingItem(itemId)
    try {
      await updateInventoryItem(itemId, { quantity: newQuantity })
      setInventory((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      )
    } catch (error) {
      console.error("Error updating quantity:", error)
    } finally {
      setUpdatingItem(null)
    }
  }

  const lowStockItems = inventory.filter((item) => item.quantity <= item.min_quantity)
  const okItems = inventory.filter((item) => item.quantity > item.min_quantity)

  const inventoryStats = [
    { label: "Total de Itens", value: inventory.length.toString(), icon: Package, isAlert: false },
    { label: "Estoque Baixo", value: lowStockItems.length.toString(), icon: AlertTriangle, isAlert: lowStockItems.length > 0 },
    { label: "Em Dia", value: okItems.length.toString(), icon: CheckCircle2, isAlert: false },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">Estoque</h1>
          <p className="text-muted-foreground">Controle de peças e materiais</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} className="gap-2 bg-transparent">
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {inventoryStats.map((stat) => (
          <Card key={stat.label} className="border-border/50 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="text-sm font-medium">{stat.label}</CardDescription>
              <stat.icon className={`h-4 w-4 ${stat.isAlert ? "text-destructive" : "text-muted-foreground"}`} />
            </CardHeader>
            <CardContent>
              <span className={`font-serif text-2xl font-bold ${stat.isAlert ? "text-destructive" : "text-foreground"}`}>
                {stat.value}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <CardTitle className="font-serif text-lg text-destructive">Estoque Baixo</CardTitle>
            </div>
            <CardDescription>Itens que precisam de reposição</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStockItems.map((item) => (
                <Badge key={item.id} variant="outline" className="border-destructive/50 text-destructive">
                  {item.name} ({item.quantity} un)
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory Table */}
      <Card className="border-border/50 bg-card">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Itens em Estoque</CardTitle>
          <CardDescription>Lista completa de materiais</CardDescription>
        </CardHeader>
        <CardContent>
          {inventory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum item no estoque.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Item</TableHead>
                    <TableHead className="text-muted-foreground">Categoria</TableHead>
                    <TableHead className="text-center text-muted-foreground">Quantidade</TableHead>
                    <TableHead className="text-center text-muted-foreground">Mínimo</TableHead>
                    <TableHead className="text-right text-muted-foreground">Preço Un.</TableHead>
                    <TableHead className="text-right text-muted-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => {
                    const isLow = item.quantity <= item.min_quantity
                    const isUpdating = updatingItem === item.id
                    
                    return (
                      <TableRow key={item.id} className="border-border/50">
                        <TableCell className="font-medium text-foreground">
                          {item.name}
                          {item.description && (
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              disabled={isUpdating || item.quantity <= 0}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className={`w-8 text-center font-medium ${isLow ? "text-destructive" : "text-foreground"}`}>
                              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 bg-transparent"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              disabled={isUpdating}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">{item.min_quantity}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          R$ {item.unit_price.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            className={
                              isLow
                                ? "bg-destructive/20 text-destructive"
                                : "bg-green-500/20 text-green-400"
                            }
                          >
                            {isLow ? "Baixo" : "Em Dia"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
