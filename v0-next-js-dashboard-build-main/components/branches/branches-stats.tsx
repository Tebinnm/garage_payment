import { Card, CardContent } from "@/components/ui/card"
import { Building2, Users, Settings, DollarSign } from "lucide-react"

const stats = [
  {
    label: "Base Branches (FREE)",
    value: "2",
    icon: Building2,
    color: "text-primary",
  },
  {
    label: "Additional Branches",
    value: "18",
    icon: Building2,
    color: "text-blue-500",
  },
  {
    label: "Total Users",
    value: "854",
    icon: Users,
    color: "text-primary",
  },
  {
    label: "With Band Config",
    value: "18",
    icon: Settings,
    color: "text-purple-500",
  },
]

export function BranchesStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-lg text-muted-foreground">{stat.label}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      <Card className="bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="text-orange-600 dark:text-orange-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">3,600 AED</div>
              <div className="text-lg text-orange-600/70 dark:text-orange-400/70">Monthly Branch Cost</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
