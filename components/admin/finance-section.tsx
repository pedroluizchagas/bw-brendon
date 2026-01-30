"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DollarSign, TrendingUp, TrendingDown, RefreshCw, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react"
import { getTransactions, getDashboardStats, type Transaction } from "@/lib/actions"

export function FinanceSection() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  async function loadData() {
    setIsLoading(true)
    try {
      const [transactionsData, statsData] = await Promise.all([
        getTransactions(),
        getDashboardStats(),
      ])
      setTransactions(transactionsData)
      setStats({
        totalRevenue: statsData.totalRevenue,
        totalExpenses: statsData.totalExpenses,
      })
    } catch (error) {
      console.error("Error loading finance data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const balance = stats.totalRevenue - stats.totalExpenses

  const financeStats = [
    { label: "Receita Total", value: `R$ ${stats.totalRevenue.toFixed(2)}`, icon: TrendingUp, color: "text-green-400" },
    { label: "Despesas Totais", value: `R$ ${stats.totalExpenses.toFixed(2)}`, icon: TrendingDown, color: "text-red-400" },
    { label: "Saldo", value: `R$ ${balance.toFixed(2)}`, icon: DollarSign, color: balance >= 0 ? "text-green-400" : "text-red-400" },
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
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">Financeiro</h1>
          <p className="text-muted-foreground">Controle financeiro da oficina</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} className="gap-2 bg-transparent">
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {financeStats.map((stat) => (
          <Card key={stat.label} className="border-border/50 bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription className="text-sm font-medium">{stat.label}</CardDescription>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <span className={`font-serif text-2xl font-bold ${stat.color}`}>{stat.value}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transactions Table */}
      <Card className="border-border/50 bg-card">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Transações Recentes</CardTitle>
          <CardDescription>Histórico de receitas e despesas</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma transação registrada ainda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Tipo</TableHead>
                    <TableHead className="text-muted-foreground">Categoria</TableHead>
                    <TableHead className="text-muted-foreground">Descrição</TableHead>
                    <TableHead className="text-right text-muted-foreground">Valor</TableHead>
                    <TableHead className="text-right text-muted-foreground">Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id} className="border-border/50">
                      <TableCell>
                        {tx.type === "income" ? (
                          <div className="flex items-center gap-2 text-green-400">
                            <ArrowUpCircle className="h-4 w-4" />
                            <span>Receita</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-400">
                            <ArrowDownCircle className="h-4 w-4" />
                            <span>Despesa</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                          {tx.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{tx.description}</TableCell>
                      <TableCell className={`text-right font-medium ${tx.type === "income" ? "text-green-400" : "text-red-400"}`}>
                        {tx.type === "income" ? "+" : "-"} R$ {Math.abs(tx.amount).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {new Date(tx.created_at).toLocaleDateString("pt-BR")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
