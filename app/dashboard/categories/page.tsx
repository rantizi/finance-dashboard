"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { IconPlus, IconEdit, IconTrash, IconCategory, IconDownload } from "@tabler/icons-react"
import { Textarea } from "@/components/ui/textarea"
import { exportToCSV } from "@/lib/export"
import { useSession } from "@/lib/auth-client"

interface Category {
  id: number
  name: string
  description: string
  type: "income" | "expense" | "asset"
  createdAt: string
  updatedAt: string
}

export default function CategoryManagement() {
  const { data: session } = useSession()
  const [categories, setCategories] = useState<Category[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [filterType, setFilterType] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Form state
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState<"income" | "expense" | "asset">("income")

  // Load data
  useEffect(() => {
    if (!session) return
    
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch all categories
        const response = await fetch("/api/categories")
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch categories")
        }
        
        setCategories(data)
      } catch (error) {
        console.error("Error fetching category data:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [session])

  const filteredCategories = categories.filter(category => {
    return filterType === "all" || category.type === filterType
  })

  const resetForm = () => {
    setName("")
    setDescription("")
    setType("income")
    setCurrentCategory(null)
  }

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setCurrentCategory(category)
      setName(category.name)
      setDescription(category.description || "")
      setType(category.type)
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
      if (currentCategory) {
        // Update existing category
        const response = await fetch(`/api/categories`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: currentCategory.id,
            name,
            description,
            type
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to update category")
        }
        
        setCategories(categories.map(category => 
          category.id === currentCategory.id ? data : category
        ))
      } else {
        // Create new category
        const response = await fetch(`/api/categories`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description,
            type
          }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to create category")
        }
        
        setCategories([...categories, data])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving category:", error)
      setError(error instanceof Error ? error.message : "Failed to save category")
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/categories?id=${id}&type=${type}`, {
        method: "DELETE",
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete category")
      }
      
      setCategories(categories.filter(category => category.id !== id))
    } catch (error) {
      console.error("Error deleting category:", error)
      setError(error instanceof Error ? error.message : "Failed to delete category")
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "income": return "Income"
      case "expense": return "Expense"
      case "asset": return "Asset"
      default: return type
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading categories...</p>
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
          <h2 className="text-2xl font-bold tracking-tight">Category Management</h2>
          <p className="text-muted-foreground">
            Manage categories for income, expenses, and assets
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportToCSV(filteredCategories, "categories")}>
            <IconDownload className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{currentCategory ? "Edit Category" : "Add Category"}</DialogTitle>
                <DialogDescription>
                  {currentCategory ? "Edit the category details below" : "Enter the details for the new category"}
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
                    <Select value={type} onValueChange={(value) => setType(value as "income" | "expense" | "asset")} required>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select category type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="asset">Asset</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">{currentCategory ? "Update" : "Add"} Category</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <IconCategory className="h-4 w-4 text-muted-foreground" />
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="asset">Asset</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            A list of all categories used in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{getTypeLabel(category.type)}</TableCell>
                  <TableCell>{category.description}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDialog(category)}
                      >
                        <IconEdit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
                      >
                        <IconTrash className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No categories found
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