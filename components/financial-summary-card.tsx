import { IconTrendingDown, IconTrendingUp, IconCurrency, IconShoppingCart, IconChartLine, IconPigMoney } from "@tabler/icons-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatCurrency } from "@/lib/finance"

interface FinancialSummaryCardProps {
  title: string
  value: number
  change?: number
  type: "income" | "expense" | "profit" | "investment"
  description?: string
  currency?: string
}

export function FinancialSummaryCard({ title, value, change, type, description, currency = "IDR" }: FinancialSummaryCardProps) {
  const getIcon = () => {
    switch (type) {
      case "income": return <IconCurrency className="size-4" />
      case "expense": return <IconShoppingCart className="size-4" />
      case "profit": return <IconChartLine className="size-4" />
      case "investment": return <IconPigMoney className="size-4" />
      default: return <IconCurrency className="size-4" />
    }
  }

  const getTrendIcon = () => {
    if (!change) return null
    return change >= 0 ? <IconTrendingUp className="size-3" /> : <IconTrendingDown className="size-3" />
  }

  const formatChange = () => {
    if (!change) return null
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
  }

  return (
    <Card className="@container/card h-full">
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between">
          <CardDescription className="flex items-center gap-2">
            {getIcon()}
            {title}
          </CardDescription>
          {change !== undefined && (
            <Badge 
              variant="outline" 
              className={`flex items-center gap-1 text-xs ${change >= 0 ? "text-green-600 dark:text-green-400 border-green-600/30 dark:border-green-400/30" : "text-red-600 dark:text-red-400 border-red-600/30 dark:border-red-400/30"}`}
            >
              {getTrendIcon()}
              {formatChange()}
            </Badge>
          )}
        </div>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {formatCurrency(value, currency)}
        </CardTitle>
      </CardHeader>
      {description && (
        <CardFooter className="mt-auto pt-0">
          <div className="text-muted-foreground text-sm">
            {description}
          </div>
        </CardFooter>
      )}
    </Card>
  )
}