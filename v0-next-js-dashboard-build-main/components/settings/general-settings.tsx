import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function GeneralSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">General Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="company-name">Company Name</Label>
          <Input id="company-name" defaultValue="Garage Payment Manager" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company-email">Company Email</Label>
          <Input id="company-email" type="email" defaultValue="admin@garagepayment.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company-phone">Company Phone</Label>
          <Input id="company-phone" type="tel" defaultValue="+971 (0) 4 123 4567" />
        </div>
      </CardContent>
    </Card>
  )
}
