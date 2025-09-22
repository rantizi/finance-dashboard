"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconCurrencyDollar, IconCategory, IconSearch, IconFilter, IconDownload, IconTrendingUp, IconTrendingDown } from "@tabler/icons-react"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV } from "@/lib/export"

interface Investment {
  id: number
  name: string
  type: string
  purchaseDate: string
  quantity: number
  purchasePrice: number
  currentPrice: number
}

interface InvestmentType {
  id: number
  name: string
}

export default function InvestmentManagement() {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [types, setTypes] = useState<InvestmentType[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentInvestment, setCurrentInvestment] = useState<Investment | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  
  // Form state
  const [name, setName] = useState("")
  const [type, setType] = useState("")
  const [purchaseDate, setPurchaseDate] = useState("")
  const [quantity, setQuantity] = useState("")
  const [purchasePrice, setPurchasePrice] = useState("")
  const [currentPrice, setCurrentPrice] = useState("")

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, this would come from API calls
        // Mock data for demonstration
        const mockInvestments: Investment[] = [
          { id: 1, name: "Apple Inc", type: "Stock", purchaseDate: "2023-01-15", quantity: 10, purchasePrice: 150, currentPrice: 175 },
          { id: 2, name: "Bitcoin", type: "Crypto", purchaseDate: "2022-11-10", quantity: 0.5, purchasePrice: 20000, currentPrice: 25000 },
          { id: 3, name: "US Treasury Bond", type: "Bond", purchaseDate: "2021-05-20", quantity: 5, purchasePrice: 1000, currentPrice: 1050 },
        ]
        
        const mockTypes: InvestmentType[] = [
          { id: 1, name: "Stock" },
          { id: 2, name: "Bond" },
          { id: 3, name: "Crypto" },
          { id: 4, name: "Mutual Fund" },
          { id: 5, name: "Real Estate" },
        ]
        
        setInvestments(mockInvestments)
        setTypes(mockTypes)
      } catch (error) {
        console.error("Error fetching investment data:", error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])

  const filteredInvestments = investments.filter(investment => {
    const matchesSearch = investment.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || investment.type === filterType
    return matchesSearch && matchesType
  })

  // Calculate investment performance
  const calculatePerformance = (investment: Investment) => {
    const costBasis = investment.quantity * investment.purchasePrice
    const currentValue = investment.quantity * investment.currentPrice
    const gainLoss = currentValue - costBasis
    const gainLossPercent = (gainLoss / costBasis) * 100
    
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
      setPurchaseDate(investment.purchaseDate)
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
        setInvestments(investments.map(investment => 
          investment.id === currentInvestment.id ? { 
            ...investment, 
            name, 
            type, 
            purchaseDate, 
            quantity: parseFloat(quantity), 
            purchasePrice: parseFloat(purchasePrice), 
            currentPrice: parseFloat(currentPrice)
          } : investment
        ))
      } else {
        // Create new investment
        const newInvestment: Investment = {
          id: investments.length + 1,
          name,
          type,
          purchaseDate,
          quantity: parseFloat(quantity),
          purchasePrice: parseFloat(purchasePrice),
          currentPrice: parseFloat(currentPrice)
        }
        setInvestments([...investments, newInvestment])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving investment:", error)
    }
  }

  const handleDelete = (id: number) => {
    setInvestments(investments.filter(investment => investment.id !== id))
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
                    <TableCell className="text-right">{investment.quantity}</TableCell>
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
                          onClick={() => handleDelete(investment.id)}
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
    </div>
  )
}