"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { IconCalendar, IconDownload, IconTrendingUp, IconTrendingDown, IconCurrency } from "@tabler/icons-react"
import { format } from "date-fns"
import { FinancialChart } from "@/components/financial-chart"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV, exportToPDF } from "@/lib/export"
import { useSession } from "@/lib/auth-client"

interface Transaction {
  id: number
  date: string
  description: string
  type: "income" | "expense"
  category: string
  amount: number
}

interface ReportData {
  incomeByCategory: { name: string; value: number }[]
  expensesByCategory: { name: string; value: number }[]
  cashFlow: { name: string; income: number; expenses: number }[]
  profitLoss: { name: string; profit: number }[]
  transactions: Transaction[]
}

export default function ReportsAnalytics() {
  const { data: session } = useSession()
  const [startDate, setStartDate] = useState<string>(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0])
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [reportType, setReportType] = useState<"profit-loss" | "balance-sheet" | "cash-flow">("profit-loss")
  const [reportData, setReportData] = useState<ReportData>({
    incomeByCategory: [],
    expensesByCategory: [],
    cashFlow: [],
    profitLoss: [],
    transactions: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session) return
    
    const fetchReportData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/reports?startDate=${startDate}&endDate=${endDate}&reportType=${reportType}`)
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch report data")
        }
        
        setReportData(data)
      } catch (error) {
        console.error("Error fetching report data:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }
    
    fetchReportData()
  }, [startDate, endDate, reportType, session])

  const totalIncome = reportData.transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = reportData.transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)

  const netProfit = totalIncome - totalExpenses

  const handleExport = (exportFormat: "csv" | "pdf") => {
    if (exportFormat === "csv") {
      exportToCSV(reportData.transactions, `transactions_${startDate}_to_${endDate}`)
    } else {
      exportToPDF(reportData.transactions, `transactions_${startDate}_to_${endDate}`, "Financial Transactions Report")
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading report data...</p>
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

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Reports & Analytics</h2>
          <p className="text-muted-foreground">
            Generate financial reports and analyze your data
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExport("csv")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => handleExport("pdf")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Report Filters</CardTitle>
          <CardDescription>
            Select the date range and report type
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <IconCalendar className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-32"
            />
          </div>
          <div className="flex items-center gap-2">
            <IconCalendar className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-32"
            />
          </div>
          <div className="flex items-center gap-2">
            <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="reportType">Report Type</Label>
            <Select value={reportType} onValueChange={(value) => setReportType(value as "profit-loss" | "balance-sheet" | "cash-flow")}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="profit-loss">Profit & Loss</SelectItem>
                <SelectItem value="balance-sheet">Balance Sheet</SelectItem>
                <SelectItem value="cash-flow">Cash Flow</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground">
              Revenue during selected period
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              Costs during selected period
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Net Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {formatCurrency(netProfit)}
            </div>
            <p className="text-xs text-muted-foreground">
              Profit during selected period
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2">
        <FinancialChart 
          type="pie" 
          data={reportData.incomeByCategory}
          title="Income by Category" 
          description="Distribution of income sources" 
        />
        <FinancialChart 
          type="pie" 
          data={reportData.expensesByCategory}
          title="Expenses by Category" 
          description="Distribution of expenses" 
        />
      </div>
      
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2">
        <FinancialChart 
          type="bar" 
          data={reportData.cashFlow?.map(d => ({ name: d.name, value: d.income })) || []}
          title="Income Trend" 
          description="Monthly income over time" 
        />
        <FinancialChart 
          type="line" 
          data={reportData.profitLoss?.map(d => ({ name: d.name, value: d.profit })) || []}
          title="Profit Trend" 
          description="Quarterly profit trend" 
        />
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Transaction Details</CardTitle>
          <CardDescription>
            Detailed list of transactions in the selected period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.transactions?.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{format(new Date(transaction.date), "MMM dd, yyyy")}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell className={`text-right font-medium ${transaction.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                    {transaction.type === "expense" ? "-" : ""}{formatCurrency(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
              {reportData.transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No transactions found for the selected period
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}