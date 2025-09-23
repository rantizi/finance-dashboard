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
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconCurrencyDollar, IconSearch, IconFilter, IconDownload, IconTrendingUp, IconTrendingDown } from "@tabler/icons-react"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV } from "@/lib/export"
import { useSession } from "@/lib/auth-client"

interface Investment {
  id: number
  name: string
  type: string
  purchaseDate: string
  quantity: number
  purchasePrice: number
  currentPrice: number
  userId: string
  createdAt: string
  updatedAt: string
  performance?: {
    costBasis: number
    currentValue: number
    gainLoss: number
    gainLossPercent: number
  }
}

interface InvestmentType {
  id: number
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export default function InvestmentManagement() {
  const { data: session } = useSession()
  const [investments, setInvestments] = useState<Investment[]>([])
  const [types, setTypes] = useState<InvestmentType[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentInvestment, setCurrentInvestment] = useState<Investment | null>(null)
  const [investmentToDelete, setInvestmentToDelete] = useState<Investment | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Form state
  const [name, setName] = useState("")
  const [type, setType] = useState("")
  const [purchaseDate, setPurchaseDate] = useState("")
  const [quantity, setQuantity] = useState("")
  const [purchasePrice, setPurchasePrice] = useState("")
  const [currentPrice, setCurrentPrice] = useState("")

  // Load data
  useEffect(() => {
    if (!session) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch investments
        const investmentsResponse = await fetch("/api/investment")
        const investmentsData = await investmentsResponse.json()
        
        if (!investmentsResponse.ok) {
          throw new Error(investmentsData.error || "Failed to fetch investments")
        }
        
        setInvestments(investmentsData)
        
        // Fetch types (we'll use a generic approach since there's no specific endpoint)
        const typesResponse = await fetch("/api/categories?type=investment")
        const typesData = await typesResponse.json()
        
        if (!typesResponse.ok) {
          // Fallback to hardcoded types if API fails
          const fallbackTypes: InvestmentType[] = [
            { id: 1, name: "Stock", description: "", createdAt: "", updatedAt: "" },
            { id: 2, name: "Bond", description: "", createdAt: "", updatedAt: "" },
            { id: 3, name: "Crypto", description: "", createdAt: "", updatedAt: "" },
            { id: 4, name: "Mutual Fund", description: "", createdAt: "", updatedAt: "" },
            { id: 5, name: "Real Estate", description: "", createdAt: "", updatedAt: "" },
          ]
          setTypes(fallbackTypes)
        } else {
          setTypes(typesData)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [session])

  const filteredInvestments = investments.filter(investment => {
    const matchesSearch = investment.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || investment.type === filterType
    return matchesSearch && matchesType
  })

  // Calculate investment performance (fallback if not provided by API)
  const calculatePerformance = (investment: Investment) => {
    // If performance is already calculated by the API, use it
    if (investment.performance) {
      return investment.performance
    }
    
    // Otherwise calculate it manually
    const quantity = typeof investment.quantity === 'string' ? parseFloat(investment.quantity) : investment.quantity
    const purchasePrice = typeof investment.purchasePrice === 'string' ? parseFloat(investment.purchasePrice) : investment.purchasePrice
    const currentPrice = typeof investment.currentPrice === 'string' ? parseFloat(investment.currentPrice) : investment.currentPrice
    
    const costBasis = quantity * purchasePrice
    const currentValue = quantity * currentPrice
    const gainLoss = currentValue - costBasis
    const gainLossPercent = costBasis !== 0 ? (gainLoss / costBasis) * 100 : 0
    
    return {
      costBasis,
      currentValue,
      gainLoss,
      gainLossPercent
    }
  }

  const resetForm = () => {
    setName("")
    setType("")
    setPurchaseDate("")
    setQuantity("")
    setPurchasePrice("")
    setCurrentPrice("")
    setCurrentInvestment(null)
  }

  const handleOpenDialog = (investment?: Investment) => {
    if (investment) {
      setCurrentInvestment(investment)
      setName(investment.name)
      setType(investment.type)
      setPurchaseDate(new Date(investment.purchaseDate).toISOString().split('T')[0])
      setQuantity(investment.quantity.toString())
      setPurchasePrice(investment.purchasePrice.toString())
      setCurrentPrice(investment.currentPrice.toString())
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
      if (currentInvestment) {
        // Update existing investment
        const response = await fetch(`/api/investment`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: currentInvestment.id,
            name,
            type,
            purchaseDate,
            quantity: parseFloat(quantity),
            purchasePrice: parseFloat(purchasePrice),
            currentPrice: parseFloat(currentPrice)
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to update investment")
        }
        
        setInvestments(investments.map(investment => 
          investment.id === currentInvestment.id ? data : investment
        ))
      } else {
        // Create new investment
        const response = await fetch(`/api/investment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            type,
            purchaseDate,
            quantity: parseFloat(quantity),
            purchasePrice: parseFloat(purchasePrice),
            currentPrice: parseFloat(currentPrice)
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to create investment")
        }
        
        setInvestments([...investments, data])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving investment:", error)
      setError(error instanceof Error ? error.message : "Failed to save investment")
    }
  }

  const handleDeleteClick = (investment: Investment) => {
    setInvestmentToDelete(investment)
  }

  const handleDeleteConfirm = async () => {
    if (!investmentToDelete) return
    
    try {
      const response = await fetch(`/api/investment?id=${investmentToDelete.id}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete investment")
      }
      
      setInvestments(investments.filter(investment => investment.id !== investmentToDelete.id))
      setInvestmentToDelete(null)
    } catch (error) {
      console.error("Error deleting investment:", error)
      setError(error instanceof Error ? error.message : "Failed to delete investment")
    }
  }

  const handleDeleteCancel = () => {
    setInvestmentToDelete(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading investments...</p>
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
          <h2 className="text-2xl font-bold tracking-tight">Investment Portfolio</h2>
          <p className="text-muted-foreground">
            Track and manage all company investments
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToCSV(filteredInvestments, "investment_records")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Investment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{currentInvestment ? "Edit Investment" : "Add Investment"}</DialogTitle>
                <DialogDescription>
                  {currentInvestment ? "Edit the investment details below" : "Enter the details for the new investment"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Name
                    </Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Type
                    </Label>
                    <Select value={type} onValueChange={setType} required>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select investment type" />
                      </SelectTrigger>
                      <SelectContent>
                        {types.map(type => (
                          <SelectItem key={type.id} value={type.name}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="purchaseDate" className="text-right">
                      Purchase Date
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="purchaseDate"
                        type="date"
                        value={purchaseDate}
                        onChange={(e) => setPurchaseDate(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCalendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="quantity" className="text-right">
                      Quantity
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      step="0.0001"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="purchasePrice" className="text-right">
                      Purchase Price
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="purchasePrice"
                        type="number"
                        step="0.01"
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCurrencyDollar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="currentPrice" className="text-right">
                      Current Price
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="currentPrice"
                        type="number"
                        step="0.01"
                        value={currentPrice}
                        onChange={(e) => setCurrentPrice(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCurrencyDollar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{currentInvestment ? "Update" : "Add"} Investment</Button>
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
              placeholder="Search investments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <IconFilter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {types.map(type => (
                <SelectItem key={type.id} value={type.name}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Investment Holdings</CardTitle>
          <CardDescription>
            A list of all company investments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Purchase Price</TableHead>
                <TableHead className="text-right">Current Price</TableHead>
                <TableHead className="text-right">Cost Basis</TableHead>
                <TableHead className="text-right">Current Value</TableHead>
                <TableHead className="text-right">Gain/Loss</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvestments.map((investment) => {
                const performance = calculatePerformance(investment)
                return (
                  <TableRow key={investment.id}>
                    <TableCell className="font-medium">{investment.name}</TableCell>
                    <TableCell>{investment.type}</TableCell>
                    <TableCell>{format(new Date(investment.purchaseDate), "MMM dd, yyyy")}</TableCell>
                    <TableCell className="text-right">{parseFloat(investment.quantity.toFixed(4))}</TableCell>
                    <TableCell className="text-right">{formatCurrency(investment.purchasePrice)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(investment.currentPrice)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(performance.costBasis)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(performance.currentValue)}</TableCell>
                    <TableCell className={`text-right font-medium ${performance.gainLoss >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                      <div className="flex items-center justify-end gap-1">
                        {performance.gainLoss >= 0 ? (
                          <IconTrendingUp className="h-4 w-4" />
                        ) : (
                          <IconTrendingDown className="h-4 w-4" />
                        )}
                        {formatCurrency(performance.gainLoss)} ({performance.gainLossPercent.toFixed(2)}%)
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(investment)}
                        >
                          <IconEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(investment)}
                        >
                          <IconTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredInvestments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-muted-foreground">
                    No investments found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <AlertDialog open={!!investmentToDelete} onOpenChange={(open) => !open && handleDeleteCancel()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the investment record
              for {investmentToDelete?.name} purchased on {investmentToDelete && format(new Date(investmentToDelete.purchaseDate), "MMM dd, yyyy")} 
              with a purchase price of {investmentToDelete && formatCurrency(investmentToDelete.purchasePrice)}.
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