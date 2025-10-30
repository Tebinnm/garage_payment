import { SettingsHeader } from "@/components/settings/settings-header"
import { GeneralSettings } from "@/components/settings/general-settings"
import { NotificationSettings } from "@/components/settings/notification-settings"
import { SecuritySettings } from "@/components/settings/security-settings"
import { SystemPreferences } from "@/components/settings/system-preferences"
import { SettingsActions } from "@/components/settings/settings-actions"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <SettingsHeader />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GeneralSettings />
        <NotificationSettings />
        <SecuritySettings />
        <SystemPreferences />
      </div>
      <SettingsActions />
    </div>
  )
}
