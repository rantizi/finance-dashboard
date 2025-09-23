"use client"

import { useState, useEffect } from "react"
import { FinancialSummaryCard } from "@/components/financial-summary-card"
import { RecentTransactions } from "@/components/recent-transactions"
import { FinancialChart } from "@/components/financial-chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IconPlus, IconTrendingUp, IconTrendingDown, IconPigMoney, IconBuildingBank } from "@tabler/icons-react"
import { formatCurrency } from "@/lib/finance"
import { useSession } from "@/lib/auth-client"

interface SummaryData {
  totalIncome: number
  totalExpenses: number
  netProfit: number
  totalAssets: number
  totalInvestments: number
  investmentGainLoss: number
}

interface Transaction {
  id: number
  date: string
  amount: number
  description: string
  type: "income" | "expense"
  category?: string
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [summaryData, setSummaryData] = useState<SummaryData>({
    totalIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
    totalAssets: 0,
    totalInvestments: 0,
    investmentGainLoss: 0
  })
  
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([])
  const [incomeVsExpensesData, setIncomeVsExpensesData] = useState<{name: string, value: number}[]>([])
  const [expenseByCategoryData, setExpenseByCategoryData] = useState<{name: string, value: number}[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch dashboard summary data
        const dashboardResponse = await fetch("/api/dashboard")
        const dashboardData = await dashboardResponse.json()
        
        if (!dashboardResponse.ok) {
          throw new Error(dashboardData.error || "Failed to fetch dashboard data")
        }
        
        setSummaryData(dashboardData.summary)
        setRecentTransactions(dashboardData.recentTransactions)
        
        // For now, we'll use mock data for charts
        // In a real implementation, we would fetch this from the API
        setIncomeVsExpensesData([
          { name: "Jan", value: 12000 },
          { name: "Feb", value: 15000 },
          { name: "Mar", value: 11000 },
          { name: "Apr", value: 13000 },
          { name: "May", value: 14000 },
          { name: "Jun", value: 12500 },
        ])
        
        setExpenseByCategoryData([
          { name: "Office", value: 2500 },
          { name: "Software", value: 3200 },
          { name: "Marketing", value: 1800 },
          { name: "Travel", value: 1200 },
          { name: "Salaries", value: 15000 },
        ])
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [session])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          <FinancialSummaryCard 
            title="Total Income" 
            value={summaryData.totalIncome} 
            change={12.5} 
            type="income" 
            description="Monthly income" 
          />
          <FinancialSummaryCard 
            title="Total Expenses" 
            value={summaryData.totalExpenses} 
            change={-5.2} 
            type="expense" 
            description="Monthly expenses" 
          />
          <FinancialSummaryCard 
            title="Net Profit" 
            value={summaryData.netProfit} 
            change={8.3} 
            type="profit" 
            description="Profit after expenses" 
          />
          <FinancialSummaryCard 
            title="Investment Value" 
            value={summaryData.totalInvestments} 
            change={15.7} 
            type="investment" 
            description="Total portfolio value" 
          />
        </div>
        
        {/* Charts and Recent Transactions */}
        <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2">
          <FinancialChart 
            type="line" 
            data={incomeVsExpensesData}
            title="Income Trend" 
            description="Monthly income over time" 
          />
          <FinancialChart 
            type="bar" 
            data={expenseByCategoryData}
            title="Expenses by Category" 
            description="Distribution of expenses" 
          />
        </div>
        
        <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Asset Overview</CardTitle>
              <CardDescription>Total asset value and depreciation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(summaryData.totalAssets)}</p>
                  <p className="text-sm text-muted-foreground">Total asset value</p>
                </div>
                <IconBuildingBank className="h-10 w-10 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <RecentTransactions transactions={recentTransactions} />
        </div>
        
        {/* Quick Actions */}
        <div className="px-4 lg:px-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Quickly add new financial entries</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Income
              </Button>
              <Button variant="outline">
                <IconPlus className="mr-2 h-4 w-4" />
                Log Expense
              </Button>
              <Button variant="outline">
                <IconPlus className="mr-2 h-4 w-4" />
                Add Asset
              </Button>
              <Button variant="outline">
                <IconPlus className="mr-2 h-4 w-4" />
                Add Investment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}