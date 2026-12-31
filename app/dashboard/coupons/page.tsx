"use client"

import { CodesCoupon } from "@/components/coupons/codes"
import { Pronostics } from "@/components/coupons/pronostics"
import { ReglesCoupons } from "@/components/coupons/regles"
import { EntetePage } from "@/components/entete-page"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function CouponsPage() {
  return (
    <div className="space-y-6">
      <EntetePage titre="Coupons" sousTitre="Pronostics de l'IA, codes coupon et règles" />
      <Tabs defaultValue="ia" className="gap-4">
        <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:min-w-96">
          <TabsTrigger value="ia">Pronostics IA</TabsTrigger>
          <TabsTrigger value="codes">Codes</TabsTrigger>
          <TabsTrigger value="regles">Règles</TabsTrigger>
        </TabsList>
        <TabsContent value="ia">
          <Pronostics />
        </TabsContent>
        <TabsContent value="codes">
          <CodesCoupon />
        </TabsContent>
        <TabsContent value="regles">
          <ReglesCoupons />
        </TabsContent>
      </Tabs>
    </div>
  )
}
