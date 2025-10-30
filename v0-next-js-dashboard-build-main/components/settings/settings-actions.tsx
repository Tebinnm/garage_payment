import { Button } from "@/components/ui/button"

export function SettingsActions() {
  return (
    <div className="flex justify-end gap-3">
      <Button variant="outline">Cancel</Button>
      <Button className="bg-primary hover:bg-primary/90">Save Changes</Button>
    </div>
  )
}
