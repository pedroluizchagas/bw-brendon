 "use client"
 
 import { useEffect } from "react"
 import { useRouter } from "next/navigation"
 import { Spinner } from "@/components/ui/spinner"
 
 export default function AuthCallbackPage() {
   const router = useRouter()
 
   useEffect(() => {
     const timer = setTimeout(() => {
       router.replace("/admin")
     }, 300)
     return () => clearTimeout(timer)
   }, [router])
 
   return (
     <div className="min-h-screen flex items-center justify-center bg-background">
       <div className="flex flex-col items-center gap-4">
         <Spinner />
         <p className="text-sm text-muted-foreground">
           Finalizando autenticação...
         </p>
       </div>
     </div>
   )
 }
