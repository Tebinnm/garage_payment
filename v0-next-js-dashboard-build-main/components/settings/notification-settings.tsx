"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { useState } from "react"

export function NotificationSettings() {
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(false)
  const [smsNotifications, setSmsNotifications] = useState(true)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Notification Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Email Notifications</div>
            <div className="text-sm text-muted-foreground">Receive email notifications for important updates</div>
          </div>
          <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Push Notifications</div>
            <div className="text-sm text-muted-foreground">Receive push notifications in your browser</div>
          </div>
          <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">SMS Notifications</div>
            <div className="text-sm text-muted-foreground">Receive SMS notifications for critical alerts</div>
          </div>
          <Switch checked={smsNotifications} onCheckedChange={setSmsNotifications} />
        </div>
      </CardContent>
    </Card>
  )
}
