import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { IconTrendingUp, IconTrendingDown } from "@tabler/icons-react"

interface Transaction {
  id: number
  date: string
  amount: number
  description: string
  type: "income" | "expense"
  category?: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
  currency?: string
}

export function RecentTransactions({ transactions, currency = "IDR" }: RecentTransactionsProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Your latest financial activities</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div key={`${transaction.id}-${transaction.type}`} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${transaction.type === "income" ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"}`}>
                    {transaction.type === "income" ? (
                      <IconTrendingUp className="h-4 w-4" />
                    ) : (
                      <IconTrendingDown className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-none">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(transaction.date), "MMM dd, yyyy")}
                      {transaction.category && ` • ${transaction.category}`}
                    </p>
                  </div>
                </div>
                <div className={`text-right font-medium ${transaction.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {transaction.type === "expense" ? "-" : ""}{formatCurrency(transaction.amount, currency)}
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="py-8 text-center text-muted-foreground">
                No recent transactions
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}