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
} from "@/components/ui/alert-dialog"
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconCurrencyDollar, IconCategory, IconSearch, IconFilter, IconDownload, IconBuildingBank } from "@tabler/icons-react"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/finance"
import { exportToCSV } from "@/lib/export"
import { useSession } from "@/lib/auth-client"

interface Asset {
  id: number
  name: string
  description: string
  categoryId: number
  purchaseDate: string
  purchaseCost: number
  currentValue: number
  depreciationRate: number
  userId: string
  createdAt: string
  updatedAt: string
}

interface AssetCategory {
  id: number
  name: string
  description: string
  createdAt: string
  updatedAt: string
}

export default function AssetManagement() {
  const { data: session } = useSession()
  const [assets, setAssets] = useState<Asset[]>([])
  const [categories, setCategories] = useState<AssetCategory[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentAsset, setCurrentAsset] = useState<Asset | null>(null)
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Form state
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [purchaseDate, setPurchaseDate] = useState("")
  const [purchaseCost, setPurchaseCost] = useState("")
  const [currentValue, setCurrentValue] = useState("")
  const [depreciationRate, setDepreciationRate] = useState("")

  // Load data
  useEffect(() => {
    if (!session) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch assets
        const assetsResponse = await fetch("/api/asset")
        const assetsData = await assetsResponse.json()
        
        if (!assetsResponse.ok) {
          throw new Error(assetsData.error || "Failed to fetch assets")
        }
        
        setAssets(assetsData)
        
        // Fetch categories
        const categoriesResponse = await fetch("/api/categories?type=asset")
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

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          asset.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || asset.categoryId === parseInt(filterCategory)
    return matchesSearch && matchesCategory
  })

  const resetForm = () => {
    setName("")
    setDescription("")
    setCategoryId("")
    setPurchaseDate("")
    setPurchaseCost("")
    setCurrentValue("")
    setDepreciationRate("")
    setCurrentAsset(null)
  }

  const handleOpenDialog = (asset?: Asset) => {
    if (asset) {
      setCurrentAsset(asset)
      setName(asset.name)
      setDescription(asset.description || "")
      setCategoryId(asset.categoryId.toString())
      setPurchaseDate(new Date(asset.purchaseDate).toISOString().split('T')[0])
      setPurchaseCost(asset.purchaseCost.toString())
      setCurrentValue(asset.currentValue.toString())
      setDepreciationRate(asset.depreciationRate.toString())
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
      if (currentAsset) {
        // Update existing asset
        const response = await fetch(`/api/asset`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: currentAsset.id,
            name,
            description,
            categoryId: parseInt(categoryId),
            purchaseDate,
            purchaseCost: parseFloat(purchaseCost),
            currentValue: parseFloat(currentValue),
            depreciationRate: parseFloat(depreciationRate)
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to update asset")
        }
        
        setAssets(assets.map(asset => 
          asset.id === currentAsset.id ? data : asset
        ))
      } else {
        // Create new asset
        const response = await fetch(`/api/asset`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description,
            categoryId: parseInt(categoryId),
            purchaseDate,
            purchaseCost: parseFloat(purchaseCost),
            currentValue: parseFloat(currentValue),
            depreciationRate: parseFloat(depreciationRate)
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to create asset")
        }
        
        setAssets([...assets, data])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving asset:", error)
      setError(error instanceof Error ? error.message : "Failed to save asset")
    }
  }

  const handleDeleteClick = (asset: Asset) => {
    setAssetToDelete(asset)
  }

  const handleDeleteConfirm = async () => {
    if (!assetToDelete) return
    
    try {
      const response = await fetch(`/api/asset?id=${assetToDelete.id}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete asset")
      }
      
      setAssets(assets.filter(asset => asset.id !== assetToDelete.id))
      setAssetToDelete(null)
    } catch (error) {
      console.error("Error deleting asset:", error)
      setError(error instanceof Error ? error.message : "Failed to delete asset")
    }
  }

  const handleDeleteCancel = () => {
    setAssetToDelete(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading assets...</p>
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
          <h2 className="text-2xl font-bold tracking-tight">Asset Management</h2>
          <p className="text-muted-foreground">
            Track and manage all company assets
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToCSV(filteredAssets, "asset_records")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Asset
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{currentAsset ? "Edit Asset" : "Add Asset"}</DialogTitle>
                <DialogDescription>
                  {currentAsset ? "Edit the asset details below" : "Enter the details for the new asset"}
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
                    <Label htmlFor="purchaseCost" className="text-right">
                      Purchase Cost
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="purchaseCost"
                        type="number"
                        step="0.01"
                        value={purchaseCost}
                        onChange={(e) => setPurchaseCost(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCurrencyDollar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="currentValue" className="text-right">
                      Current Value
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="currentValue"
                        type="number"
                        step="0.01"
                        value={currentValue}
                        onChange={(e) => setCurrentValue(e.target.value)}
                        className="pl-10"
                        required
                      />
                      <IconCurrencyDollar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="depreciationRate" className="text-right">
                      Depreciation (%)
                    </Label>
                    <div className="col-span-3 relative">
                      <Input
                        id="depreciationRate"
                        type="number"
                        step="0.01"
                        value={depreciationRate}
                        onChange={(e) => setDepreciationRate(e.target.value)}
                        className="pl-10"
                      />
                      <IconCategory className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{currentAsset ? "Update" : "Add"} Asset</Button>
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
              placeholder="Search assets..."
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
          <CardTitle>Asset Records</CardTitle>
          <CardDescription>
            A list of all company assets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead className="text-right">Purchase Cost</TableHead>
                <TableHead className="text-right">Current Value</TableHead>
                <TableHead className="text-right">Depreciation (%)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssets.map((asset) => {
                const category = categories.find(c => c.id === asset.categoryId)
                return (
                  <TableRow key={asset.id}>
                    <TableCell className="font-medium">{asset.name}</TableCell>
                    <TableCell>{category?.name || "Uncategorized"}</TableCell>
                    <TableCell>{format(new Date(asset.purchaseDate), "MMM dd, yyyy")}</TableCell>
                    <TableCell className="text-right">{formatCurrency(asset.purchaseCost)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(asset.currentValue)}</TableCell>
                    <TableCell className="text-right">{asset.depreciationRate}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(asset)}
                        >
                          <IconEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(asset)}
                        >
                          <IconTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredAssets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No assets found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <AlertDialog open={!!assetToDelete} onOpenChange={(open) => !open && handleDeleteCancel()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the asset record
              for {assetToDelete?.name} purchased on {assetToDelete && format(new Date(assetToDelete.purchaseDate), "MMM dd, yyyy")} 
              with a purchase cost of {assetToDelete && formatCurrency(assetToDelete.purchaseCost)}.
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