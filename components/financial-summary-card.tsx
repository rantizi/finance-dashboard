import { IconTrendingDown, IconTrendingUp, IconCurrencyDollar, IconShoppingCart, IconChartLine, IconPigMoney } from "@tabler/icons-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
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
}

export function FinancialSummaryCard({ title, value, change, type, description }: FinancialSummaryCardProps) {
  const getIcon = () => {
    switch (type) {
      case "income": return <IconCurrencyDollar className="size-4" />
      case "expense": return <IconShoppingCart className="size-4" />
      case "profit": return <IconChartLine className="size-4" />
      case "investment": return <IconPigMoney className="size-4" />
      default: return <IconCurrencyDollar className="size-4" />
    }
  }

  const getTrendIcon = () => {
    if (!change) return null
    return change >= 0 ? <IconTrendingUp className="size-4" /> : <IconTrendingDown className="size-4" />
  }

  const getTrendColor = () => {
    if (!change) return "default"
    return change >= 0 ? "default" : "destructive"
  }

  const formatChange = () => {
    if (!change) return null
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
  }

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          {getIcon()}
          {title}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {formatCurrency(value)}
        </CardTitle>
        {change !== undefined && (
          <CardAction>
            <Badge variant="outline" className={change >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
              {getTrendIcon()}
              {formatChange()}
            </Badge>
          </CardAction>
        )}
      </CardHeader>
      {description && (
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">
            {description}
          </div>
        </CardFooter>
      )}
    </Card>
  )
}