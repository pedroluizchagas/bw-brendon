"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Truck, Building2, Guitar, Music, Mic2, HelpCircle, RefreshCw, Loader2, Phone, Calendar, Package, ChevronLeft, ChevronRight, MoreHorizontal, Eye, Minus } from "lucide-react"
import { getServiceOrders, updateOrderStatus, getInventory, updateInventoryItem, type ServiceOrder, type InventoryItem } from "@/lib/actions"

interface KanbanColumn {
  id: string
  title: string
  color: string
  description: string
}

const columns: KanbanColumn[] = [
  { id: "pending", title: "Solicitações", color: "bg-blue-500", description: "Novos orçamentos" },
  { id: "awaiting_instrument", title: "Aguardando Instrumento", color: "bg-yellow-500", description: "Cliente vai entregar ou buscar" },
  { id: "analyzing", title: "Em Análise", color: "bg-cyan-500", description: "Avaliação na bancada" },
  { id: "awaiting_approval", title: "Aguardando Aprovação", color: "bg-orange-500", description: "Orçamento enviado" },
  { id: "in_progress", title: "Em Execução", color: "bg-primary", description: "Serviço em andamento" },
  { id: "awaiting_parts", title: "Aguardando Peças", color: "bg-rose-500", description: "Faltando material" },
  { id: "completed", title: "Finalizado", color: "bg-green-500", description: "Pronto para entrega" },
  { id: "delivered", title: "Concluído", color: "bg-muted-foreground", description: "Entregue e pago" },
]

const instrumentIcons: Record<string, typeof Guitar> = {
  guitarra: Guitar,
  "violao-aco": Music,
  "violao-nylon": Music,
  violao: Music,
  "baixo-4c": Mic2,
  "baixo-5c": Mic2,
  baixo: Mic2,
  outros: HelpCircle,
}

const instrumentLabels: Record<string, string> = {
  guitarra: "Guitarra",
  "violao-aco": "Violão Aço",
  "violao-nylon": "Violão Nylon",
  violao: "Violão",
  "baixo-4c": "Baixo 4c",
  "baixo-5c": "Baixo 5c+",
  baixo: "Baixo",
  outros: "Outro",
}

export function KanbanBoard() {
  const [orders, setOrders] = useState<ServiceOrder[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [movingOrder, setMovingOrder] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null)
  const [usePartDialogOpen, setUsePartDialogOpen] = useState(false)
  const [selectedPart, setSelectedPart] = useState<string>("")
  const [partQuantity, setPartQuantity] = useState(1)
  const [orderForPart, setOrderForPart] = useState<string | null>(null)

  async function loadData() {
    setIsLoading(true)
    try {
      const [ordersData, inventoryData] = await Promise.all([
        getServiceOrders(),
        getInventory()
      ])
      setOrders(ordersData)
      setInventory(inventoryData)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const getOrdersByStatus = (status: string) => {
    return orders.filter((order) => order.status === status)
  }

  const handleMoveOrder = async (orderId: string, newStatus: string) => {
    setMovingOrder(orderId)
    try {
      await updateOrderStatus(orderId, newStatus)
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      )
    } catch (error) {
      console.error("Error moving order:", error)
    } finally {
      setMovingOrder(null)
    }
  }

  const handleUsePart = async () => {
    if (!selectedPart || partQuantity <= 0) return
    
    const item = inventory.find(i => i.id === selectedPart)
    if (!item) return
    
    const newQuantity = Math.max(0, item.quantity - partQuantity)
    
    try {
      await updateInventoryItem(selectedPart, { quantity: newQuantity })
      setInventory(prev => 
        prev.map(i => i.id === selectedPart ? { ...i, quantity: newQuantity } : i)
      )
      setUsePartDialogOpen(false)
      setSelectedPart("")
      setPartQuantity(1)
      setOrderForPart(null)
    } catch (error) {
      console.error("Error updating inventory:", error)
    }
  }

  const getNextStatus = (currentStatus: string): string | null => {
    const currentIndex = columns.findIndex((col) => col.id === currentStatus)
    if (currentIndex < columns.length - 1) {
      return columns[currentIndex + 1].id
    }
    return null
  }

  const getPrevStatus = (currentStatus: string): string | null => {
    const currentIndex = columns.findIndex((col) => col.id === currentStatus)
    if (currentIndex > 0) {
      return columns[currentIndex - 1].id
    }
    return null
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  const lowStockItems = inventory.filter(i => i.quantity <= i.min_quantity)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">Kanban de Serviços</h1>
          <p className="text-muted-foreground">Gerencie o fluxo de trabalho da oficina</p>
        </div>
        <div className="flex items-center gap-2">
          {lowStockItems.length > 0 && (
            <Badge variant="destructive" className="gap-1">
              <Package className="h-3 w-3" />
              {lowStockItems.length} itens em baixa
            </Badge>
          )}
          <Button variant="outline" size="sm" onClick={loadData} className="gap-2 bg-transparent">
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </Button>
        </div>
      </div>

      <ScrollArea className="w-full pb-4">
        <div className="flex gap-4 pb-4">
          {columns.map((column) => {
            const columnOrders = getOrdersByStatus(column.id)
            return (
              <div key={column.id} className="w-72 flex-shrink-0 md:w-80">
                <Card className="border-border/50 bg-card/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${column.color}`} />
                      <div className="flex-1">
                        <CardTitle className="text-sm font-medium text-foreground">
                          {column.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">{column.description}</p>
                      </div>
                      <Badge variant="secondary" className="ml-auto">
                        {columnOrders.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 min-h-[200px]">
                    {columnOrders.map((order) => {
                      const InstrumentIcon = instrumentIcons[order.instrument_type] || HelpCircle
                      const nextStatus = getNextStatus(order.status)
                      const prevStatus = getPrevStatus(order.status)
                      const isMoving = movingOrder === order.id
                      
                      return (
                        <Card
                          key={order.id}
                          className="border-border/50 bg-background transition-all hover:border-primary/50"
                        >
                          <CardContent className="p-3">
                            {/* Header */}
                            <div className="mb-2 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-foreground">{order.customer_name}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {order.delivery_requested ? (
                                  <Badge variant="outline" className="gap-1 border-accent/50 text-accent text-xs px-1.5">
                                    <Truck className="h-3 w-3" />
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="gap-1 border-muted-foreground/50 text-muted-foreground text-xs px-1.5">
                                    <Building2 className="h-3 w-3" />
                                  </Badge>
                                )}
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-6 w-6 p-0"
                                      onClick={() => setSelectedOrder(order)}
                                    >
                                      <Eye className="h-3 w-3" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                      <DialogTitle className="font-serif">Detalhes do Pedido</DialogTitle>
                                    </DialogHeader>
                                    {selectedOrder && (
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <p className="text-xs text-muted-foreground">Cliente</p>
                                            <p className="font-medium text-foreground">{selectedOrder.customer_name}</p>
                                          </div>
                                          <div>
                                            <p className="text-xs text-muted-foreground">WhatsApp</p>
                                            <a 
                                              href={`https://wa.me/55${selectedOrder.customer_phone.replace(/\D/g, '')}`}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="flex items-center gap-1 font-medium text-primary hover:underline"
                                            >
                                              <Phone className="h-3 w-3" />
                                              {selectedOrder.customer_phone}
                                            </a>
                                          </div>
                                        </div>
                                        <div>
                                          <p className="text-xs text-muted-foreground">Instrumento</p>
                                          <p className="font-medium text-foreground">
                                            {instrumentLabels[selectedOrder.instrument_type] || selectedOrder.instrument_type}
                                            {selectedOrder.instrument_brand && ` - ${selectedOrder.instrument_brand}`}
                                            {selectedOrder.instrument_model && ` ${selectedOrder.instrument_model}`}
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-muted-foreground">Serviços</p>
                                          <p className="font-medium text-foreground">
                                            {selectedOrder.services?.map((s) => s.service?.name).filter(Boolean).join(", ") || "Sem serviços"}
                                          </p>
                                        </div>
                                        {selectedOrder.notes && (
                                          <div>
                                            <p className="text-xs text-muted-foreground">Observações</p>
                                            <p className="text-foreground">{selectedOrder.notes}</p>
                                          </div>
                                        )}
                                        {selectedOrder.delivery_requested && selectedOrder.delivery_address && (
                                          <div>
                                            <p className="text-xs text-muted-foreground">Endereço de Entrega</p>
                                            <p className="text-foreground">{selectedOrder.delivery_address}</p>
                                          </div>
                                        )}
                                        <div className="flex justify-between items-center pt-4 border-t border-border">
                                          <div>
                                            <p className="text-xs text-muted-foreground">Criado em</p>
                                            <p className="text-foreground">{formatDate(selectedOrder.created_at)}</p>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-xs text-muted-foreground">Valor Estimado</p>
                                            <p className="font-serif text-xl font-bold text-primary">R$ {selectedOrder.total_price.toFixed(2)}</p>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </div>
                            
                            {/* Instrument info */}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <InstrumentIcon className="h-4 w-4 shrink-0" />
                              <span className="truncate">
                                {instrumentLabels[order.instrument_type] || order.instrument_type}
                                {order.instrument_brand && ` ${order.instrument_brand}`}
                              </span>
                            </div>
                            
                            {/* Services */}
                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                              {order.services?.map((s) => s.service?.name).filter(Boolean).join(", ") || "Sem serviços"}
                            </p>
                            
                            {/* Footer */}
                            <div className="mt-2 flex items-center justify-between">
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                {formatDate(order.created_at)}
                              </span>
                              <span className="text-sm font-medium text-accent">
                                R$ {order.total_price.toFixed(2)}
                              </span>
                            </div>
                            
                            {/* Actions */}
                            <div className="mt-3 flex gap-2">
                              {prevStatus && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 text-xs h-7 bg-transparent"
                                  onClick={() => handleMoveOrder(order.id, prevStatus)}
                                  disabled={isMoving}
                                >
                                  {isMoving ? <Loader2 className="h-3 w-3 animate-spin" /> : <><ChevronLeft className="h-3 w-3" /> Voltar</>}
                                </Button>
                              )}
                              {/* Use Part Button (only in progress) */}
                              {order.status === "in_progress" && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="h-7 px-2"
                                  onClick={() => {
                                    setOrderForPart(order.id)
                                    setUsePartDialogOpen(true)
                                  }}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                              )}
                              {nextStatus && (
                                <Button
                                  variant="default"
                                  size="sm"
                                  className="flex-1 text-xs h-7"
                                  onClick={() => handleMoveOrder(order.id, nextStatus)}
                                  disabled={isMoving}
                                >
                                  {isMoving ? <Loader2 className="h-3 w-3 animate-spin" /> : <>Avançar <ChevronRight className="h-3 w-3" /></>}
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                    {columnOrders.length === 0 && (
                      <div className="rounded-lg border border-dashed border-border/50 p-6 text-center text-sm text-muted-foreground">
                        Nenhum item
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* Use Part Dialog */}
      <Dialog open={usePartDialogOpen} onOpenChange={setUsePartDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Baixar Peça do Estoque</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Selecionar Peça</Label>
              <Select value={selectedPart} onValueChange={setSelectedPart}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder="Escolha uma peça" />
                </SelectTrigger>
                <SelectContent>
                  {inventory.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{item.name}</span>
                        <Badge variant={item.quantity <= item.min_quantity ? "destructive" : "outline"} className="text-xs">
                          {item.quantity} un
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantidade</Label>
              <Input
                type="number"
                min={1}
                value={partQuantity}
                onChange={(e) => setPartQuantity(Number(e.target.value))}
                className="bg-secondary border-border"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setUsePartDialogOpen(false)} className="bg-transparent">
                Cancelar
              </Button>
              <Button onClick={handleUsePart} disabled={!selectedPart || partQuantity <= 0}>
                Confirmar Baixa
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
