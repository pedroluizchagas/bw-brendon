 "use client"
 
 import { useState } from "react"
 import Image from "next/image"
 import { useRouter } from "next/navigation"
 import { createClient } from "@/lib/supabase/client"
 import { Button } from "@/components/ui/button"
 import { Card, CardContent } from "@/components/ui/card"
 import { ShieldCheck } from "lucide-react"
 import { z } from "zod"
 import { zodResolver } from "@hookform/resolvers/zod"
 import { useForm } from "react-hook-form"
 import {
   Form,
   FormField,
   FormItem,
   FormLabel,
   FormControl,
   FormMessage,
 } from "@/components/ui/form"
 import { Input } from "@/components/ui/input"
 import { Alert, AlertDescription } from "@/components/ui/alert"
 
 const schema = z.object({
   email: z.string().email("E-mail inválido"),
   password: z.string().min(6, "Senha mínima de 6 caracteres"),
 })
 
 export default function LoginPage() {
   const router = useRouter()
   const [error, setError] = useState<string | null>(null)
   const [loading, setLoading] = useState(false)
   const form = useForm<z.infer<typeof schema>>({
     resolver: zodResolver(schema),
     defaultValues: { email: "", password: "" },
   })
 
   const onSubmit = async (values: z.infer<typeof schema>) => {
     setError(null)
     setLoading(true)
     const supabase = createClient()
     const { error } = await supabase.auth.signInWithPassword({
       email: values.email,
       password: values.password,
     })
     setLoading(false)
     if (error) {
       setError(error.message)
       return
     }
     router.replace("/admin")
   }
 
   return (
     <div className="min-h-screen flex items-center justify-center bg-background px-4">
       <Card className="w-full max-w-md border-border/50">
         <CardContent className="p-6">
           <div className="flex flex-col items-center gap-3">
             <Image
               src="/logo.png"
               alt="BW Luthieria"
               width={120}
               height={40}
               className="h-10 w-auto"
               priority
             />
             <div className="flex items-center gap-2 text-muted-foreground text-sm">
               <ShieldCheck className="h-4 w-4" />
               <span>Acesso seguro ao painel administrativo</span>
             </div>
           </div>
 
           <div className="mt-6 space-y-4">
             {error && (
               <Alert variant="destructive">
                 <AlertDescription>{error}</AlertDescription>
               </Alert>
             )}
 
             <Form {...form}>
               <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
                 <FormField
                   control={form.control}
                   name="email"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>E-mail</FormLabel>
                       <FormControl>
                         <Input type="email" placeholder="seu@email.com" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
 
                 <FormField
                   control={form.control}
                   name="password"
                   render={({ field }) => (
                     <FormItem>
                       <FormLabel>Senha</FormLabel>
                       <FormControl>
                         <Input type="password" placeholder="••••••••" {...field} />
                       </FormControl>
                       <FormMessage />
                     </FormItem>
                   )}
                 />
 
                 <Button className="w-full" type="submit" disabled={loading}>
                   {loading ? "Entrando..." : "Entrar"}
                 </Button>
               </form>
             </Form>
           </div>
 
 
         </CardContent>
       </Card>
     </div>
   )
 }
