"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconCurrencyDollar, IconBuildingBank, IconCategory, IconSearch, IconFilter, IconDownload } from "@tabler/icons-react"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV } from "@/lib/export"

interface Expense {
  id: number
  date: string
  amount: number
  vendor: string
  categoryId: number
  paymentMethod: string
  description: string
  receiptPath: string
}

interface ExpenseCategory {
  id: number
  name: string
}

export default function ExpenseManagement() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentExpense, setCurrentExpense] = useState<Expense | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  
  // Form state
  const [date, setDate] = useState("")
  const [amount, setAmount] = useState("")
  const [vendor, setVendor] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [description, setDescription] = useState("")
  const [receiptPath, setReceiptPath] = useState("")

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, this would come from API calls
        // Mock data for demonstration
        const mockExpenses: Expense[] = [
          { id: 1, date: "2023-06-15", amount: 1200, vendor: "Office Supply Co", categoryId: 1, paymentMethod: "Credit Card", description: "Office supplies", receiptPath: "" },
          { id: 2, date: "2023-06-12", amount: 800, vendor: "Software Inc", categoryId: 2, paymentMethod: "Bank Transfer", description: "Software subscription", receiptPath: "" },
          { id: 3, date: "2023-06-10", amount: 5000, vendor: "Marketing Agency", categoryId: 3, paymentMethod: "Bank Transfer", description: "Marketing campaign", receiptPath: "" },
        ]
        
        const mockCategories: ExpenseCategory[] = [
          { id: 1, name: "Office Supplies" },
          { id: 2, name: "Software" },
          { id: 3, name: "Marketing" },
          { id: 4, name: "Travel" },
          { id: 5, name: "Salaries" },
        ]
        
        setExpenses(mockExpenses)
        setCategories(mockCategories)
      } catch (error) {
        console.error("Error fetching expense data:", error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.vendor.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          expense.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || expense.categoryId === parseInt(filterCategory)
    const matchesPaymentMethod = filterPaymentMethod === "all" || expense.paymentMethod === filterPaymentMethod
    return matchesSearch && matchesCategory && matchesPaymentMethod
  })

  const resetForm = () => {
    setDate("")
    setAmount("")
    setVendor("")
    setCategoryId("")
    setPaymentMethod("")
    setDescription("")
    setReceiptPath("")
    setCurrentExpense(null)
  }

  const handleOpenDialog = (expense?: Expense) => {
    if (expense) {
      setCurrentExpense(expense)
      setDate(expense.date)
      setAmount(expense.amount.toString())
      setVendor(expense.vendor)
      setCategoryId(expense.categoryId.toString())
      setPaymentMethod(expense.paymentMethod)
      setDescription(expense.description)
      setReceiptPath(expense.receiptPath)
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (currentExpense) {
        // Update existing expense
        setExpenses(expenses.map(expense => 
          expense.id === currentExpense.id ? { 
            ...expense, 
            date, 
            amount: parseFloat(amount), 
            vendor, 
            categoryId: parseInt(categoryId), 
            paymentMethod, 
            description, 
            receiptPath 
          } : expense
        ))
      } else {
        // Create new expense
        const newExpense: Expense = {
          id: expenses.length + 1,
          date,
          amount: parseFloat(amount),
          vendor,
          categoryId: parseInt(categoryId),
          paymentMethod,
          description,
          receiptPath
        }
        setExpenses([...expenses, newExpense])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving expense:", error)
    }
  }

  const handleDelete = (id: number) => {
    setExpenses(expenses.filter(expense => expense.id !== id))
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading expense records...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Expense Management</h2>
          <p className="text-muted-foreground">
            Track and manage all company expenditures
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToCSV(filteredExpenses, "expense_records")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <IconPlus className="mr-2 h-4 w-4" />
                Log Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{currentExpense ? "Edit Expense" : "Log Expense"}</DialogTitle>
                <DialogDescription>
                  {currentExpense ? "Edit the expense details below" : "Enter the details for the new expense entry"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">
                      Date
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCalendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">
                      Amount
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCurrencyDollar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="vendor" className="text-right">
                      Vendor
                    </Label>
                    <Input
                      id="vendor"
                      value={vendor}
                      onChange={(e) => setVendor(e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">
                      Category
                    </Label>
                    <Select value={categoryId} onValueChange={setCategoryId} required>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="paymentMethod" className="text-right">
                      Payment Method
                    </Label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Credit Card">Credit Card</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Check">Check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Description
                    </Label>
                    <Input
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="receipt" className="text-right">
                      Receipt
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="receipt"
                        value={receiptPath}
                        onChange={(e) => setReceiptPath(e.target.value)}
                        className="pl-10"
                      />
                      <IconBuildingBank className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{currentExpense ? "Update" : "Log"} Expense</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative w-full">
            <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <IconFilter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id.toString()}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterPaymentMethod} onValueChange={setFilterPaymentMethod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payment Methods</SelectItem>
              <SelectItem value="Credit Card">Credit Card</SelectItem>
              <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
              <SelectItem value="Cash">Cash</SelectItem>
              <SelectItem value="Check">Check</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Expense Records</CardTitle>
          <CardDescription>
            A list of all expense entries for your company
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.map((expense) => {
                const category = categories.find(c => c.id === expense.categoryId)
                return (
                  <TableRow key={expense.id}>
                    <TableCell>{format(new Date(expense.date), "MMM dd, yyyy")}</TableCell>
                    <TableCell>{expense.vendor}</TableCell>
                    <TableCell>{category?.name || "Uncategorized"}</TableCell>
                    <TableCell>{expense.paymentMethod}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(expense.amount)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(expense)}
                        >
                          <IconEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <IconTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredExpenses.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No expense records found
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