"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Guitar, Music, Mic2, HelpCircle, Truck, Building2, ArrowLeft, ArrowRight, CheckCircle2, Send, Loader2, MapPin, AlertCircle, Receipt } from "lucide-react"
import { getServices, createServiceOrder, type Service } from "@/lib/actions"

const instruments = [
  { id: "guitarra", label: "Guitarra", icon: Guitar },
  { id: "violao-aco", label: "Violão Aço", icon: Music },
  { id: "violao-nylon", label: "Violão Nylon", icon: Music },
  { id: "baixo-4c", label: "Baixo 4 cordas", icon: Mic2 },
  { id: "baixo-5c", label: "Baixo 5+ cordas", icon: Mic2 },
  { id: "outros", label: "Outros", icon: HelpCircle },
]

// Bairros de Divinópolis com taxas de delivery
const neighborhoods = [
  { id: "centro", name: "Centro", fee: 15 },
  { id: "niteroi", name: "Niterói", fee: 20 },
  { id: "catalao", name: "Catalão", fee: 20 },
  { id: "porto-velho", name: "Porto Velho", fee: 20 },
  { id: "esplanada", name: "Esplanada", fee: 25 },
  { id: "icarai", name: "Icaraí", fee: 25 },
  { id: "danilo-passos", name: "Danilo Passos", fee: 25 },
  { id: "santa-clara", name: "Santa Clara", fee: 25 },
  { id: "manoel-valinhas", name: "Manoel Valinhas", fee: 30 },
  { id: "jardim-nova-america", name: "Jardim Nova América", fee: 30 },
  { id: "interlagos", name: "Interlagos", fee: 30 },
  { id: "outros", name: "Outro bairro (consultar)", fee: 35 },
]

interface ServiceWizardProps {
  onComplete: () => void
}

export function ServiceWizard({ onComplete }: ServiceWizardProps) {
  const [step, setStep] = useState(1)
  const [instrument, setInstrument] = useState("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [logistics, setLogistics] = useState<"oficina" | "delivery">("oficina")
  const [neighborhood, setNeighborhood] = useState("")
  const [address, setAddress] = useState("")
  const [name, setName] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [brand, setBrand] = useState("")
  const [model, setModel] = useState("")
  const [notes, setNotes] = useState("")
  
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderCreated, setOrderCreated] = useState(false)
  const [orderNumber, setOrderNumber] = useState("")

  useEffect(() => {
    async function loadServices() {
      try {
        const data = await getServices()
        setServices(data)
      } catch (error) {
        console.error("Error loading services:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadServices()
  }, [])

  const selectedNeighborhood = neighborhoods.find(n => n.id === neighborhood)
  const deliveryFee = logistics === "delivery" && selectedNeighborhood ? selectedNeighborhood.fee : 0

  const totalServices = services
    .filter((s) => selectedServices.includes(s.id))
    .reduce((acc, s) => acc + s.base_price, 0)
  
  const total = totalServices + deliveryFee

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  const formatWhatsApp = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 2) return numbers
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return name.trim() !== "" && whatsapp.replace(/\D/g, '').length >= 10
      case 2:
        return instrument !== ""
      case 3:
        return selectedServices.length > 0
      case 4:
        return logistics === "oficina" || (logistics === "delivery" && neighborhood !== "")
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      // Save to database
      const order = await createServiceOrder({
        customer_name: name,
        customer_phone: whatsapp,
        instrument_type: instrument,
        instrument_brand: brand || undefined,
        instrument_model: model || undefined,
        notes: notes || undefined,
        delivery_requested: logistics === "delivery",
        delivery_address: logistics === "delivery" ? `${selectedNeighborhood?.name} - ${address}` : undefined,
        delivery_fee: deliveryFee,
        total_price: total,
        services: services
          .filter((s) => selectedServices.includes(s.id))
          .map((s) => ({ service_id: s.id, price: s.base_price }))
      })
      
      setOrderNumber(order.id.slice(0, 8).toUpperCase())
      setOrderCreated(true)
    } catch (error) {
      console.error("Error saving order:", error)
    }
    
    setIsSubmitting(false)
  }

  const sendToWhatsApp = () => {
    const selectedServiceNames = services
      .filter((s) => selectedServices.includes(s.id))
      .map((s) => s.name)
      .join(", ")

    const instrumentLabel = instruments.find((i) => i.id === instrument)?.label || instrument
    
    const message = encodeURIComponent(
      `*PRÉ-ORÇAMENTO BW LUTHIERIA*\n` +
      `Pedido: #${orderNumber}\n\n` +
      `*Cliente:* ${name}\n` +
      `*WhatsApp:* ${whatsapp}\n\n` +
      `*Instrumento:* ${instrumentLabel}${brand ? ` - ${brand}` : ""}${model ? ` ${model}` : ""}\n` +
      `*Serviços:* ${selectedServiceNames}\n\n` +
      `*Logística:* ${logistics === "delivery" ? `Delivery (${selectedNeighborhood?.name})` : "Vou levar na oficina"}\n` +
      `${logistics === "delivery" && address ? `*Endereço:* ${address}\n` : ""}` +
      `\n*ESTIMATIVA: R$ ${total.toFixed(2)}*\n` +
      `${notes ? `\n*Obs:* ${notes}` : ""}\n\n` +
      `⚠️ Este valor é uma estimativa. O valor final será confirmado após avaliação presencial na bancada.`
    )

    window.open(`https://wa.me/5537999210077?text=${message}`, "_blank")
    onComplete()
  }

  // Group services by category
  const servicesByCategory = services.reduce((acc, service) => {
    if (!acc[service.category]) {
      acc[service.category] = []
    }
    acc[service.category].push(service)
    return acc
  }, {} as Record<string, Service[]>)

  const categoryLabels: Record<string, string> = {
    regulagem: "Regulagem & Setup",
    eletrica: "Elétrica",
    customizacao: "Customização",
    reparo: "Reparos",
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Order Confirmation Card
  if (orderCreated) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h3 className="mt-4 font-serif text-2xl font-bold text-foreground">Pré-orçamento enviado!</h3>
          <p className="mt-2 text-muted-foreground">Seu pedido foi registrado com sucesso</p>
        </div>

        {/* Order Card */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">Pedido #{orderNumber}</span>
              </div>
              <Badge variant="secondary" className="bg-accent/20 text-accent">
                Aguardando
              </Badge>
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cliente</span>
                <span className="text-foreground font-medium">{name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Instrumento</span>
                <span className="text-foreground">
                  {instruments.find((i) => i.id === instrument)?.label}
                  {brand && ` ${brand}`}
                  {model && ` ${model}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Serviços</span>
                <span className="text-foreground text-right max-w-[180px]">
                  {services.filter((s) => selectedServices.includes(s.id)).map((s) => s.name).join(", ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Logística</span>
                <span className="text-foreground">
                  {logistics === "delivery" ? `Delivery (${selectedNeighborhood?.name})` : "Na oficina"}
                </span>
              </div>
              
              <Separator className="my-3" />
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Serviços</span>
                <span className="text-foreground">R$ {totalServices.toFixed(2)}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frete ({selectedNeighborhood?.name})</span>
                  <span className="text-foreground">R$ {deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-semibold text-foreground">Estimativa Total</span>
                <span className="font-serif text-xl font-bold text-primary">R$ {total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <div className="flex items-start gap-3 rounded-lg bg-accent/10 p-4 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-accent" />
          <p className="text-muted-foreground">
            Este valor é uma <strong className="text-foreground">estimativa</strong>. O valor final será confirmado após avaliação presencial na bancada.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Button 
            onClick={sendToWhatsApp} 
            className="w-full gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.862.114-.943-.049-.084-.182-.133-.38-.232z"/>
            </svg>
            Enviar para WhatsApp da BW
          </Button>
          <Button 
            variant="outline" 
            onClick={onComplete}
            className="w-full bg-transparent"
          >
            Fechar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-between">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                s < step
                  ? "bg-primary text-primary-foreground"
                  : s === step
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
            </div>
            {s < 4 && (
              <div
                className={`mx-2 h-0.5 w-8 sm:w-12 md:w-16 ${
                  s < step ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Identification */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-foreground">Seus dados</h3>
            <p className="text-sm text-muted-foreground">Preencha para começar o orçamento</p>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                placeholder="Seu nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp *</Label>
              <Input
                id="whatsapp"
                placeholder="(00) 00000-0000"
                value={whatsapp}
                onChange={(e) => setWhatsapp(formatWhatsApp(e.target.value))}
                maxLength={15}
                className="bg-secondary border-border"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Instrument Selection */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-foreground">Qual é o seu instrumento?</h3>
            <p className="text-sm text-muted-foreground">Selecione o tipo de instrumento</p>
          </div>
          <RadioGroup value={instrument} onValueChange={setInstrument} className="grid grid-cols-2 gap-3">
            {instruments.map((inst) => (
              <Label
                key={inst.id}
                htmlFor={inst.id}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all ${
                  instrument === inst.id
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <RadioGroupItem value={inst.id} id={inst.id} className="sr-only" />
                <inst.icon className={`h-8 w-8 ${instrument === inst.id ? "text-primary" : "text-muted-foreground"}`} />
                <span className={`text-sm font-medium text-center ${instrument === inst.id ? "text-foreground" : "text-muted-foreground"}`}>
                  {inst.label}
                </span>
              </Label>
            ))}
          </RadioGroup>
          
          <div className="space-y-3 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">Informações adicionais (opcional)</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="brand" className="text-xs">Marca</Label>
                <Input
                  id="brand"
                  placeholder="Ex: Fender"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="bg-secondary border-border"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="model" className="text-xs">Modelo</Label>
                <Input
                  id="model"
                  placeholder="Ex: Stratocaster"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="bg-secondary border-border"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Service Selection */}
      {step === 3 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-foreground">O que você precisa?</h3>
            <p className="text-sm text-muted-foreground">Selecione um ou mais serviços</p>
          </div>
          <div className="space-y-6 max-h-[350px] overflow-y-auto pr-2">
            {Object.entries(servicesByCategory).map(([category, categoryServices]) => (
              <div key={category} className="space-y-2">
                <h4 className="text-sm font-semibold text-accent">
                  {categoryLabels[category] || category}
                </h4>
                <div className="space-y-2">
                  {categoryServices.map((service) => (
                    <Card
                      key={service.id}
                      className={`cursor-pointer transition-all ${
                        selectedServices.includes(service.id)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => handleServiceToggle(service.id)}
                    >
                      <CardContent className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={selectedServices.includes(service.id)}
                            onCheckedChange={() => handleServiceToggle(service.id)}
                          />
                          <div>
                            <span className="font-medium text-foreground text-sm">{service.name}</span>
                            {service.description && (
                              <p className="text-xs text-muted-foreground">{service.description}</p>
                            )}
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-accent/20 text-accent shrink-0">
                          R$ {service.base_price.toFixed(0)}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* Observation field */}
          <div className="space-y-2 pt-4 border-t border-border">
            <Label htmlFor="notes" className="text-sm">Observações (opcional)</Label>
            <Input
              id="notes"
              placeholder="Descreva o problema ou detalhe adicional..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-secondary border-border"
            />
          </div>
          
          {selectedServices.length > 0 && (
            <div className="rounded-lg bg-secondary p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal estimado:</span>
                <span className="font-serif text-xl font-bold text-foreground">R$ {totalServices.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Logistics */}
      {step === 4 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-foreground">Como prefere?</h3>
            <p className="text-sm text-muted-foreground">Escolha a logística do serviço</p>
          </div>
          <RadioGroup value={logistics} onValueChange={(v) => setLogistics(v as "oficina" | "delivery")} className="space-y-3">
            <Label
              htmlFor="oficina"
              className={`flex cursor-pointer items-center gap-4 rounded-lg border-2 p-4 transition-all ${
                logistics === "oficina"
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <RadioGroupItem value="oficina" id="oficina" />
              <Building2 className={`h-6 w-6 ${logistics === "oficina" ? "text-primary" : "text-muted-foreground"}`} />
              <div>
                <span className="font-medium text-foreground">Vou levar na oficina</span>
                <p className="text-sm text-muted-foreground">Traga seu instrumento até nós</p>
              </div>
            </Label>
            <Label
              htmlFor="delivery"
              className={`flex cursor-pointer items-center gap-4 rounded-lg border-2 p-4 transition-all ${
                logistics === "delivery"
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <RadioGroupItem value="delivery" id="delivery" />
              <Truck className={`h-6 w-6 ${logistics === "delivery" ? "text-primary" : "text-muted-foreground"}`} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">Delivery (Leva-e-traz)</span>
                  <Badge variant="secondary" className="bg-primary/20 text-primary text-xs">Recomendado</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Buscamos e devolvemos seu instrumento</p>
              </div>
            </Label>
          </RadioGroup>
          
          {logistics === "delivery" && (
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="space-y-2">
                <Label htmlFor="neighborhood" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Bairro em Divinópolis *
                </Label>
                <Select value={neighborhood} onValueChange={setNeighborhood}>
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue placeholder="Selecione seu bairro" />
                  </SelectTrigger>
                  <SelectContent>
                    {neighborhoods.map((n) => (
                      <SelectItem key={n.id} value={n.id}>
                        <div className="flex items-center justify-between w-full gap-4">
                          <span>{n.name}</span>
                          <Badge variant="outline" className="ml-2 text-xs">
                            +R$ {n.fee}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Endereço completo (opcional)</Label>
                <Input
                  id="address"
                  placeholder="Rua, número, complemento"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="bg-secondary border-border"
                />
              </div>
            </div>
          )}
          
          <div className="rounded-lg bg-secondary p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Serviços:</span>
                <span className="text-foreground">R$ {totalServices.toFixed(2)}</span>
              </div>
              {logistics === "delivery" && selectedNeighborhood && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Frete ({selectedNeighborhood.name}):</span>
                  <span className="text-foreground">R$ {deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-border pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">Total estimado:</span>
                  <span className="font-serif text-xl font-bold text-primary">R$ {total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Warning */}
          <div className="flex items-start gap-3 rounded-lg bg-accent/10 p-3 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 text-accent mt-0.5" />
            <p className="text-muted-foreground">
              Este valor é uma <strong className="text-foreground">estimativa</strong>. O valor final será confirmado após avaliação presencial na bancada.
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4">
        {step > 1 ? (
          <Button variant="outline" onClick={() => setStep(step - 1)} className="gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        ) : (
          <div />
        )}
        {step < 4 ? (
          <Button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Próximo
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!canProceed() || isSubmitting}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Gerar Pré-Orçamento
          </Button>
        )}
      </div>
    </div>
  )
}
