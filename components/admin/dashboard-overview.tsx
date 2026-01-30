"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DollarSign, Wrench, Clock, TrendingUp, Truck, Building2, RefreshCw, Loader2 } from "lucide-react"
import { getDashboardStats, getServiceOrders, type ServiceOrder } from "@/lib/actions"

const statusLabels: Record<string, string> = {
  pending: "Novo Pedido",
  awaiting_instrument: "Aguardando Instrumento",
  in_progress: "Em Bancada",
  awaiting_parts: "Aguardando Peças",
  completed: "Pronto",
  delivered: "Finalizado",
}

const statusColors: Record<string, string> = {
  pending: "bg-accent/20 text-accent",
  awaiting_instrument: "bg-yellow-500/20 text-yellow-400",
  in_progress: "bg-primary/20 text-primary",
  awaiting_parts: "bg-orange-500/20 text-orange-400",
  completed: "bg-green-500/20 text-green-400",
  delivered: "bg-muted-foreground/20 text-muted-foreground",
}

export function DashboardOverview() {
  const [stats, setStats] = useState({
    activeOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    lowStockItems: 0,
    totalOrders: 0,
  })
  const [recentOrders, setRecentOrders] = useState<ServiceOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)

  async function loadData() {
    setIsLoading(true)
    try {
      const [statsData, ordersData] = await Promise.all([
        getDashboardStats(),
        getServiceOrders(),
      ])
      setStats(statsData)
      setRecentOrders(ordersData.slice(0, 5))
    } catch (error) {
      console.error("Error loading dashboard:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const ticketMedio = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0

  const statCards = [
    { label: "Faturamento Total", value: `R$ ${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, trend: null },
    { label: "Serviços em Andamento", value: stats.activeOrders.toString(), icon: Wrench, trend: null },
    { label: "Pendente de Pagamento", value: `${stats.completedOrders} serviços`, icon: Clock, trend: null },
    { label: "Ticket Médio", value: `R$ ${ticketMedio.toFixed(2)}`, icon: TrendingUp, trend: null },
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
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral da sua luthieria</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} className="gap-2 bg-transparent">
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="border-border/50 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="text-sm font-medium">{stat.label}</CardDescription>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-2xl font-bold text-foreground">{stat.value}</span>
                {stat.trend && (
                  <Badge variant="secondary" className="bg-accent/20 text-accent text-xs">
                    {stat.trend}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="border-border/50 bg-card">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Pedidos Recentes</CardTitle>
          <CardDescription>Últimas ordens de serviço</CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum pedido ainda. Os pedidos aparecerão aqui quando os clientes solicitarem orçamentos.
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 rounded-lg border border-border/50 bg-secondary/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{order.customer_name}</span>
                      {order.delivery_requested ? (
                        <Badge variant="outline" className="gap-1 border-accent/50 text-accent">
                          <Truck className="h-3 w-3" />
                          Delivery
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 border-muted-foreground/50 text-muted-foreground">
                          <Building2 className="h-3 w-3" />
                          Oficina
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {order.instrument_type}
                      {order.instrument_brand && ` ${order.instrument_brand}`}
                      {order.instrument_model && ` ${order.instrument_model}`}
                      {" • "}
                      {order.services?.map((s) => s.service?.name).filter(Boolean).join(", ") || "Sem serviços"}
                    </p>
                    <p className="text-xs font-medium text-accent">
                      R$ {order.total_price.toFixed(2)}
                    </p>
                  </div>
                  <Badge className={statusColors[order.status] || "bg-muted text-muted-foreground"}>
                    {statusLabels[order.status] || order.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
