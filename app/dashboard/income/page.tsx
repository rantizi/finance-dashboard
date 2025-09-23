"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconCurrencyDollar, IconFileInvoice, IconSearch, IconFilter, IconDownload } from "@tabler/icons-react"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV } from "@/lib/export"
import { useSession } from "@/lib/auth-client"

interface Income {
  id: number
  date: string
  amount: number
  source: string
  categoryId: number
  description: string
  invoiceNumber: string
  userId: string
  createdAt: string
  updatedAt: string
}

interface IncomeCategory {
  id: number
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export default function IncomeManagement() {
  const { data: session } = useSession()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [categories, setCategories] = useState<IncomeCategory[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentIncome, setCurrentIncome] = useState<Income | null>(null)
  const [incomeToDelete, setIncomeToDelete] = useState<Income | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Form state
  const [date, setDate] = useState("")
  const [amount, setAmount] = useState("")
  const [source, setSource] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [description, setDescription] = useState("")
  const [invoiceNumber, setInvoiceNumber] = useState("")

  // Load data
  useEffect(() => {
    if (!session) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch incomes
        const incomesResponse = await fetch("/api/income")
        const incomesData = await incomesResponse.json()
        
        if (!incomesResponse.ok) {
          throw new Error(incomesData.error || "Failed to fetch incomes")
        }
        
        setIncomes(incomesData)
        
        // Fetch categories
        const categoriesResponse = await fetch("/api/categories?type=income")
        const categoriesData = await categoriesResponse.json()
        
        if (!categoriesResponse.ok) {
          throw new Error(categoriesData.error || "Failed to fetch categories")
        }
        
        setCategories(categoriesData)
      } catch (error) {
        console.error("Error fetching data:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [session])

  const filteredIncomes = incomes.filter(income => {
    const matchesSearch = income.source.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          income.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || income.categoryId === parseInt(filterCategory)
    return matchesSearch && matchesCategory
  })

  const resetForm = () => {
    setDate("")
    setAmount("")
    setSource("")
    setCategoryId("")
    setDescription("")
    setInvoiceNumber("")
    setCurrentIncome(null)
  }

  const handleOpenDialog = (income?: Income) => {
    if (income) {
      setCurrentIncome(income)
      setDate(new Date(income.date).toISOString().split('T')[0])
      setAmount(income.amount.toString())
      setSource(income.source)
      setCategoryId(income.categoryId.toString())
      setDescription(income.description || "")
      setInvoiceNumber(income.invoiceNumber || "")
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
      if (currentIncome) {
        // Update existing income
        const response = await fetch(`/api/income`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: currentIncome.id,
            date,
            amount: parseFloat(amount),
            source,
            categoryId: parseInt(categoryId),
            description,
            invoiceNumber
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to update income")
        }
        
        setIncomes(incomes.map(income => 
          income.id === currentIncome.id ? data : income
        ))
      } else {
        // Create new income
        const response = await fetch(`/api/income`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            date,
            amount: parseFloat(amount),
            source,
            categoryId: parseInt(categoryId),
            description,
            invoiceNumber
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to create income")
        }
        
        setIncomes([...incomes, data])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving income:", error)
      setError(error instanceof Error ? error.message : "Failed to save income")
    }
  }

  const handleDeleteClick = (income: Income) => {
    setIncomeToDelete(income)
  }

  const handleDeleteConfirm = async () => {
    if (!incomeToDelete) return
    
    try {
      const response = await fetch(`/api/income?id=${incomeToDelete.id}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete income")
      }
      
      setIncomes(incomes.filter(income => income.id !== incomeToDelete.id))
      setIncomeToDelete(null)
    } catch (error) {
      console.error("Error deleting income:", error)
      setError(error instanceof Error ? error.message : "Failed to delete income")
    }
  }

  const handleDeleteCancel = () => {
    setIncomeToDelete(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading income records...</p>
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
          <h2 className="text-2xl font-bold tracking-tight">Income Management</h2>
          <p className="text-muted-foreground">
            Track and manage all company revenue sources
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToCSV(filteredIncomes, "income_records")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Income
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{currentIncome ? "Edit Income" : "Add Income"}</DialogTitle>
                <DialogDescription>
                  {currentIncome ? "Edit the income details below" : "Enter the details for the new income entry"}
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
                    <Label htmlFor="source" className="text-right">
                      Source
                    </Label>
                    <Input
                      id="source"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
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
                    <Label htmlFor="invoice" className="text-right">
                      Invoice #
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="invoice"
                        value={invoiceNumber}
                        onChange={(e) => setInvoiceNumber(e.target.value)}
                        className="pl-10"
                      />
                      <IconFileInvoice className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{currentIncome ? "Update" : "Add"} Income</Button>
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
              placeholder="Search income..."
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
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Income Records</CardTitle>
          <CardDescription>
            A list of all income entries for your company
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Invoice #</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIncomes.map((income) => {
                const category = categories.find(c => c.id === income.categoryId)
                return (
                  <TableRow key={income.id}>
                    <TableCell>{format(new Date(income.date), "MMM dd, yyyy")}</TableCell>
                    <TableCell>{income.source}</TableCell>
                    <TableCell>{category?.name || "Uncategorized"}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(income.amount)}</TableCell>
                    <TableCell>{income.invoiceNumber}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(income)}
                        >
                          <IconEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(income)}
                        >
                          <IconTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredIncomes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No income records found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <AlertDialog open={!!incomeToDelete} onOpenChange={(open) => !open && handleDeleteCancel()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the income record
              for {incomeToDelete?.source} on {incomeToDelete && format(new Date(incomeToDelete.date), "MMM dd, yyyy")} 
              in the amount of {incomeToDelete && formatCurrency(incomeToDelete.amount)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}