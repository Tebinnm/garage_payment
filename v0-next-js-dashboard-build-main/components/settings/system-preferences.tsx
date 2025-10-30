"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { useState } from "react"

export function SystemPreferences() {
  const [autoSave, setAutoSave] = useState(true)
  const [dataExport, setDataExport] = useState(false)
  const [analytics, setAnalytics] = useState(true)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">System Preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Auto-save</div>
            <div className="text-sm text-muted-foreground">Automatically save changes as you work</div>
          </div>
          <Switch checked={autoSave} onCheckedChange={setAutoSave} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Data Export</div>
            <div className="text-sm text-muted-foreground">Allow data export to external services</div>
          </div>
          <Switch checked={dataExport} onCheckedChange={setDataExport} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Analytics</div>
            <div className="text-sm text-muted-foreground">Help improve our service by sharing usage data</div>
          </div>
          <Switch checked={analytics} onCheckedChange={setAnalytics} />
        </div>
      </CardContent>
    </Card>
  )
}
