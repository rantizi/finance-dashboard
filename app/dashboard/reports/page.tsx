"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { IconCalendar, IconDownload, IconTrendingUp, IconTrendingDown, IconCurrencyDollar } from "@tabler/icons-react"
import { format } from "date-fns"
import { FinancialChart } from "@/components/financial-chart"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV, exportToPDF } from "@/lib/export"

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
}

export default function ReportsAnalytics() {
  const [startDate, setStartDate] = useState<string>(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0])
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [reportType, setReportType] = useState<"profit-loss" | "balance-sheet" | "cash-flow">("profit-loss")
  
  // Mock data for demonstration
  const transactions: Transaction[] = [
    { id: 1, date: "2023-06-15", description: "Client Payment", type: "income", category: "Service Revenue", amount: 2500 },
    { id: 2, date: "2023-06-14", description: "Office Supplies", type: "expense", category: "Office", amount: 1200 },
    { id: 3, date: "2023-06-12", description: "Product Sales", type: "income", category: "Sales", amount: 5000 },
    { id: 4, date: "2023-06-10", description: "Software Subscription", type: "expense", category: "Software", amount: 800 },
    { id: 5, date: "2023-06-08", description: "Consulting Fee", type: "income", category: "Service", amount: 3000 },
  ]

  const reportData: ReportData = {
    incomeByCategory: [
      { name: "Service Revenue", value: 5500 },
      { name: "Product Sales", value: 5000 },
      { name: "Investment Income", value: 1200 },
    ],
    expensesByCategory: [
      { name: "Office", value: 2500 },
      { name: "Software", value: 3200 },
      { name: "Marketing", value: 1800 },
      { name: "Travel", value: 1200 },
      { name: "Salaries", value: 15000 },
    ],
    cashFlow: [
      { name: "Jan", income: 12000, expenses: 8000 },
      { name: "Feb", income: 15000, expenses: 9000 },
      { name: "Mar", income: 11000, expenses: 7500 },
      { name: "Apr", income: 13000, expenses: 8500 },
      { name: "May", income: 14000, expenses: 9200 },
      { name: "Jun", income: 12500, expenses: 8500 },
    ],
    profitLoss: [
      { name: "Q1", profit: 12000 },
      { name: "Q2", profit: 15000 },
      { name: "Q3", profit: 11000 },
      { name: "Q4", profit: 13000 },
    ]
  }

  const filteredTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date)
    const start = new Date(startDate)
    const end = new Date(endDate)
    return transactionDate >= start && transactionDate <= end
  })

  const totalIncome = filteredTransactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = filteredTransactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0)

  const netProfit = totalIncome - totalExpenses

  const handleExport = (exportFormat: "csv" | "pdf") => {
    if (exportFormat === "csv") {
      exportToCSV(filteredTransactions, `transactions_${startDate}_to_${endDate}`)
    } else {
      exportToPDF(filteredTransactions, `transactions_${startDate}_to_${endDate}`, "Financial Transactions Report")
    }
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
            <Select value={reportType} onValueChange={(value) => setReportType(value as any)}>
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
          data={reportData.cashFlow.map(d => ({ name: d.name, value: d.income }))}
          title="Income Trend" 
          description="Monthly income over time" 
        />
        <FinancialChart 
          type="line" 
          data={reportData.profitLoss.map(d => ({ name: d.name, value: d.profit }))}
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
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{format(new Date(transaction.date), "MMM dd, yyyy")}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell className={`text-right font-medium ${transaction.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                    {transaction.type === "expense" ? "-" : ""}{formatCurrency(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
              {filteredTransactions.length === 0 && (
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