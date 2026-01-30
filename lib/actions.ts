"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidateTag } from "next/cache"

// Types
export type ServiceOrder = {
  id: string
  customer_name: string
  customer_phone: string
  customer_email: string | null
  instrument_type: string
  instrument_brand: string | null
  instrument_model: string | null
  status: string
  notes: string | null
  delivery_requested: boolean
  delivery_address: string | null
  delivery_fee: number
  total_price: number
  estimated_completion: string | null
  created_at: string
  updated_at: string
  services?: { service_id: string; price: number; service?: { name: string } }[]
}

export type Service = {
  id: string
  name: string
  description: string | null
  category: string
  base_price: number
  is_active: boolean
}

export type InventoryItem = {
  id: string
  name: string
  description: string | null
  category: string
  quantity: number
  min_quantity: number
  unit_price: number
  supplier: string | null
}

export type Transaction = {
  id: string
  type: string
  category: string
  description: string
  amount: number
  order_id: string | null
  created_at: string
}

// Services
export async function getServices() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("category")
  
  if (error) throw error
  return data as Service[]
}

// Service Orders
export async function getServiceOrders() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("service_orders")
    .select(`
      *,
      services:order_services(
        service_id,
        price,
        service:services(name)
      )
    `)
    .order("created_at", { ascending: false })
  
  if (error) throw error
  return data as ServiceOrder[]
}

export async function createServiceOrder(orderData: {
  customer_name: string
  customer_phone: string
  customer_email?: string
  instrument_type: string
  instrument_brand?: string
  instrument_model?: string
  notes?: string
  delivery_requested: boolean
  delivery_address?: string
  delivery_fee: number
  total_price: number
  services: { service_id: string; price: number }[]
}) {
  const supabase = await createClient()
  
  // Create the order
  const { data: order, error: orderError } = await supabase
    .from("service_orders")
    .insert({
      customer_name: orderData.customer_name,
      customer_phone: orderData.customer_phone,
      customer_email: orderData.customer_email || null,
      instrument_type: orderData.instrument_type,
      instrument_brand: orderData.instrument_brand || null,
      instrument_model: orderData.instrument_model || null,
      notes: orderData.notes || null,
      delivery_requested: orderData.delivery_requested,
      delivery_address: orderData.delivery_address || null,
      delivery_fee: orderData.delivery_fee,
      total_price: orderData.total_price,
      status: "pending"
    })
    .select()
    .single()
  
  if (orderError) throw orderError
  
  // Add services to the order
  if (orderData.services.length > 0) {
    const orderServices = orderData.services.map(s => ({
      order_id: order.id,
      service_id: s.service_id,
      price: s.price
    }))
    
    const { error: servicesError } = await supabase
      .from("order_services")
      .insert(orderServices)
    
    if (servicesError) throw servicesError
  }
  
  revalidateTag("orders", "max")
  return order
}

export async function updateOrderStatus(orderId: string, status: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from("service_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId)
  
  if (error) throw error
  revalidateTag("orders", "max")
}

// Inventory
export async function getInventory() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("name")
  
  if (error) throw error
  return data as InventoryItem[]
}

export async function updateInventoryItem(itemId: string, updates: Partial<InventoryItem>) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from("inventory")
    .update(updates)
    .eq("id", itemId)
  
  if (error) throw error
  revalidateTag("inventory", "max")
}

export async function addInventoryItem(item: Omit<InventoryItem, "id">) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("inventory")
    .insert(item)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag("inventory", "max")
  return data
}

// Transactions
export async function getTransactions() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
  
  if (error) throw error
  return data as Transaction[]
}

export async function addTransaction(transaction: Omit<Transaction, "id" | "created_at">) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("transactions")
    .insert(transaction)
    .select()
    .single()
  
  if (error) throw error
  revalidateTag("transactions", "max")
  return data
}

// Dashboard Stats
export async function getDashboardStats() {
  const supabase = await createClient()
  
  const [ordersResult, transactionsResult, inventoryResult] = await Promise.all([
    supabase.from("service_orders").select("status, total_price"),
    supabase.from("transactions").select("type, amount"),
    supabase.from("inventory").select("quantity, min_quantity")
  ])
  
  const orders = ordersResult.data || []
  const transactions = transactionsResult.data || []
  const inventory = inventoryResult.data || []
  
  const activeOrders = orders.filter(o => !["completed", "delivered"].includes(o.status)).length
  const completedOrders = orders.filter(o => ["completed", "delivered"].includes(o.status)).length
  
  const totalRevenue = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  
  const lowStockItems = inventory.filter(i => i.quantity <= i.min_quantity).length
  
  return {
    activeOrders,
    completedOrders,
    totalRevenue,
    totalExpenses,
    lowStockItems,
    totalOrders: orders.length
  }
}
