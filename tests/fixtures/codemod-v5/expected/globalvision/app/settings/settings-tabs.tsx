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
        <TabsTrigger value="profile" className="data-[active]:font-semibold not-data-[active]:text-muted-foreground" nativeButton={false} render={<Link href="?tab=profile" />}>Profile</TabsTrigger>
        <TabsTrigger value="shop">Shop</TabsTrigger>
      </TabsList>
      <TabsContent value="profile" keepMounted className="not-data-[active]:hidden">
        <Checkbox id="news" className="data-[checked]:bg-primary data-[indeterminate]:bg-muted" />
        <Slider defaultValue={[50]} onValueCommit={(value) => console.log(value)} />
      </TabsContent>
      <TabsContent value="shop">
        <ResponsiveCollection mount="both" desktop={<table />} mobile={<ul />} />
        <ResponsiveCollection mount="one" desktop={<table />} mobile={<ul />} />
      </TabsContent>
    </Tabs>
  )
}
