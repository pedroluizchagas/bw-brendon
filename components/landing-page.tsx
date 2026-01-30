"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Wrench, Zap, Palette, Hammer, Truck, Phone, MapPin, Instagram, ChevronRight, Sparkles, Shield, Clock, ArrowRight, Star, Check, Music } from "lucide-react"
import { ServiceWizard } from "@/components/service-wizard"

const services = [
  {
    icon: Wrench,
    title: "Regulagem Completa",
    subtitle: "Setup Profissional",
    description: "Ajuste preciso de ação, tensor, entonação, oitavas e altura de captadores."
  },
  {
    icon: Zap,
    title: "Elétrica",
    subtitle: "Blindagem & Captadores",
    description: "Instalação, blindagem completa e eliminação de ruídos indesejados."
  },
  {
    icon: Hammer,
    title: "Trastes",
    subtitle: "Troca & Retífica",
    description: "Nivelamento, coroamento e polimento. Trastes de aço inox ou níquel-prata."
  },
  {
    icon: Palette,
    title: "Customização",
    subtitle: "Upgrades Premium",
    description: "Hardware premium, modificações exclusivas que transformam seu instrumento."
  },
  {
    icon: Shield,
    title: "Reparos",
    subtitle: "Estruturais & Colagem",
    description: "Restauração de braços, colagem de headstocks, reparos em nut e rastilho."
  },
  {
    icon: Truck,
    title: "Delivery",
    subtitle: "Leva-e-Traz",
    description: "Buscamos e entregamos seu instrumento em Divinópolis e região."
  }
]

const stats = [
  { value: "500+", label: "Instrumentos atendidos" },
  { value: "5", label: "Anos de experiência" },
  { value: "100%", label: "Satisfação garantida" },
  { value: "24h", label: "Resposta rápida" },
]

const processSteps = [
  { 
    number: "01", 
    title: "Contato",
    description: "Você solicita pelo site ou WhatsApp com detalhes do serviço"
  },
  { 
    number: "02", 
    title: "Análise",
    description: "Avaliamos seu instrumento e enviamos orçamento detalhado"
  },
  { 
    number: "03", 
    title: "Execução",
    description: "Realizamos o serviço com peças premium e técnica apurada"
  },
  { 
    number: "04", 
    title: "Entrega",
    description: "Seu instrumento volta pronto para você arrasar"
  },
]

const testimonials = [
  {
    name: "Lucas Mendes",
    role: "Guitarrista",
    text: "Minha Strat nunca soou tão bem. O setup ficou impecável e a blindagem eliminou todo o ruído.",
    rating: 5
  },
  {
    name: "Marina Santos",
    role: "Professora de Violão",
    text: "Profissionalismo e qualidade. O serviço de delivery é um diferencial incrível.",
    rating: 5
  },
  {
    name: "Pedro Oliveira",
    role: "Baixista",
    text: "Troca de trastes perfeita. Meu baixo parece outro instrumento. Recomendo demais!",
    rating: 5
  },
]

export function LandingPage() {
  const [wizardOpen, setWizardOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/95 backdrop-blur-md border-b border-border/50 py-3" : "bg-transparent py-5"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 md:px-8">
          <Image
            src="/logo.png"
            alt="BW Luthieria"
            width={160}
            height={50}
            className="h-10 w-auto md:h-12"
            priority
          />
          <nav className="hidden items-center gap-8 lg:flex">
            {["Início", "Serviços", "Processo", "Sobre", "Contato"].map((item) => (
              <a 
                key={item}
                href={`#${item.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`} 
                className="relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-primary transition-all group-hover:w-full" />
              </a>
            ))}
          </nav>
          <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6">
                Orçamento
                <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Solicitar Orçamento</DialogTitle>
              </DialogHeader>
              <ServiceWizard onComplete={() => setWizardOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Hero Section - Full Screen */}
      <section id="inicio" className="relative min-h-screen flex items-center">
        {/* Background */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero-luthieria.jpg"
            alt="Luthier trabalhando"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/60" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-20 md:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-4 py-2 text-sm text-primary">
                <Sparkles className="h-4 w-4" />
                Luthieria Premium em Divinópolis
              </div>
              
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                <span className="text-foreground">Precisão técnica.</span>
                <br />
                <span className="text-primary">Paixão musical.</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                Transformamos seu instrumento em uma extensão perfeita da sua arte. Setup, elétrica e customização com os melhores componentes do mercado.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 h-14 text-base">
                      Solicitar Orçamento
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </DialogTrigger>
                </Dialog>
                <a href="https://wa.me/5537999210077" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto gap-2 rounded-full px-8 h-14 text-base bg-transparent border-border hover:bg-secondary">
                    <Phone className="h-5 w-5" />
                    WhatsApp
                  </Button>
                </a>
              </div>

              {/* Quick Stats */}
              <div className="flex gap-8 pt-8 border-t border-border/50">
                {stats.slice(0, 3).map((stat) => (
                  <div key={stat.label}>
                    <div className="text-3xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-primary to-transparent" />
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-primary py-6">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-foreground">{stat.value}</div>
                <div className="text-sm text-primary-foreground/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="servicos" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block text-sm font-medium uppercase tracking-widest text-primary mb-4">Serviços</span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
              Expertise completa para seu instrumento
            </h2>
            <p className="text-lg text-muted-foreground">
              Cada instrumento é único e merece atenção individualizada. Oferecemos diagnóstico completo e soluções personalizadas.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card 
                key={service.title}
                className="group relative overflow-hidden border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-500"
              >
                <CardContent className="p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                      <service.icon className="h-7 w-7" />
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs font-medium uppercase tracking-wider text-primary">{service.subtitle}</div>
                      <h3 className="font-serif text-xl font-semibold text-foreground">{service.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 h-1 w-0 bg-primary transition-all duration-500 group-hover:w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="processo" className="py-24 md:py-32 bg-secondary/30 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-block text-sm font-medium uppercase tracking-widest text-primary mb-4">Como Funciona</span>
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
                Nosso processo em 4 etapas
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Do primeiro contato à entrega final, garantimos transparência e qualidade em cada etapa do serviço.
              </p>
              
              <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8">
                    Iniciar Agora
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>

            <div className="space-y-6">
              {processSteps.map((step, index) => (
                <div key={step.number} className="flex gap-6 group">
                  <div className="flex flex-col items-center">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                      {step.number}
                    </div>
                    {index < processSteps.length - 1 && (
                      <div className="w-px h-full bg-border mt-2" />
                    )}
                  </div>
                  <div className="pb-8">
                    <h3 className="font-serif text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="sobre" className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <span className="inline-block text-sm font-medium uppercase tracking-widest text-primary mb-4">Sobre a BW</span>
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
                Excelência em cada detalhe
              </h2>
              <div className="space-y-4 text-lg text-muted-foreground">
                <p>
                  Nascida em Divinópolis com a missão de elevar o padrão sonoro da região, a BW Luthieria une <strong className="text-foreground">precisão técnica e paixão pela música</strong>.
                </p>
                <p>
                  Não apenas consertamos instrumentos; nós desbloqueamos o <strong className="text-foreground">verdadeiro potencial</strong> da sua guitarra, violão ou contrabaixo.
                </p>
                <p>
                  Utilizamos os <strong className="text-foreground">melhores componentes do mercado mundial</strong> e oferecemos nosso serviço exclusivo de leva-e-traz.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {[
                  "Peças e componentes premium importados",
                  "Atendimento personalizado e transparente", 
                  "Serviço de delivery exclusivo na região"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 lg:order-2 relative">
              <div className="aspect-square rounded-3xl overflow-hidden bg-secondary/50">
                <Image
                  src="/images/hero-luthieria.jpg"
                  alt="BW Luthieria Workshop"
                  fill
                  className="object-cover"
                />
              </div>
              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Music className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">5+</div>
                    <div className="text-sm text-muted-foreground">Anos de experiência</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 md:py-32 bg-secondary/30 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block text-sm font-medium uppercase tracking-widest text-primary mb-4">Depoimentos</span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
              O que dizem nossos clientes
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border-border/50 bg-card/50">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-6 leading-relaxed">"{testimonial.text}"</p>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-primary/5" />
        <div className="relative mx-auto max-w-4xl px-4 text-center md:px-8">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
            Pronto para elevar seu som?
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Solicite um orçamento agora e descubra como podemos transformar seu instrumento.
          </p>
          <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-10 h-14 text-lg">
                Solicitar Orçamento Grátis
                <ArrowRight className="h-5 w-5" />
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </section>

      {/* Footer */}
      <footer id="contato" className="border-t border-border/50 bg-secondary/30 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-12 md:grid-cols-4">
            <div className="md:col-span-2">
              <Image
                src="/logo.png"
                alt="BW Luthieria"
                width={160}
                height={50}
                className="h-12 w-auto mb-4"
              />
              <p className="text-muted-foreground max-w-sm">
                Luthieria especializada em Divinópolis, MG. Manutenção, customização e delivery exclusivo para guitarras, violões e contrabaixos.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Contato</h3>
              <div className="space-y-3">
                <a 
                  href="https://wa.me/5537999210077" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  (37) 99921-0077
                </a>
                <a 
                  href="https://instagram.com/bwluthieria" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Instagram className="h-4 w-4" />
                  @bwluthieria
                </a>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  Divinópolis, MG
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-4">Links</h3>
              <div className="space-y-3">
                {["Serviços", "Processo", "Sobre", "Contato"].map((link) => (
                  <a 
                    key={link}
                    href={`#${link.toLowerCase()}`} 
                    className="block text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border/50 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} BW Luthieria. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/5537999210077"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-all hover:scale-110 hover:shadow-xl"
        aria-label="Falar no WhatsApp"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
          <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.862.114-.943-.049-.084-.182-.133-.38-.232z"/>
        </svg>
      </a>
    </div>
  )
}
