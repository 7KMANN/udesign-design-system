"use client"

import Link from "next/link"

// A relative import of the ui folder.
import { Checkbox } from "../../components/ui/checkbox"
import { ResponsiveCollection } from "../../components/ui/responsive-collection"
import { Slider } from "../../components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"

export function SettingsTabs({ tab }: { tab: string }) {
  return (
    <Tabs value={tab}>
      <TabsList>
        <TabsTrigger asChild value="profile" className="data-[state=active]:font-semibold data-[state=inactive]:text-muted-foreground">
          <Link href="?tab=profile">Profile</Link>
        </TabsTrigger>
        <TabsTrigger value="shop">Shop</TabsTrigger>
      </TabsList>
      <TabsContent value="profile" forceMount className="data-[state=inactive]:hidden">
        <Checkbox id="news" className="data-[state=checked]:bg-primary data-[state=indeterminate]:bg-muted" />
        <Slider defaultValue={[50]} onValueCommit={(value) => console.log(value)} />
      </TabsContent>
      <TabsContent value="shop">
        <ResponsiveCollection desktop={<table />} mobile={<ul />} />
        <ResponsiveCollection mount="one" desktop={<table />} mobile={<ul />} />
      </TabsContent>
    </Tabs>
  )
}
