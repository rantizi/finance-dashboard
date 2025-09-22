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

interface Category {
  id: number
  name: string
  description: string
  type: "income" | "expense" | "asset"
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [filterType, setFilterType] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  
  // Form state
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState<"income" | "expense" | "asset">("income")

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, this would come from API calls
        // Mock data for demonstration
        const mockCategories: Category[] = [
          { id: 1, name: "Service Revenue", description: "Income from services provided", type: "income" },
          { id: 2, name: "Product Sales", description: "Income from product sales", type: "income" },
          { id: 3, name: "Office Supplies", description: "Expenses for office materials", type: "expense" },
          { id: 4, name: "Software", description: "Software subscriptions and licenses", type: "expense" },
          { id: 5, name: "Equipment", description: "Company equipment and devices", type: "asset" },
          { id: 6, name: "Furniture", description: "Office furniture and fixtures", type: "asset" },
        ]
        
        setCategories(mockCategories)
      } catch (error) {
        console.error("Error fetching category data:", error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])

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
      setDescription(category.description)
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
        setCategories(categories.map(category => 
          category.id === currentCategory.id ? { 
            ...category, 
            name, 
            description, 
            type
          } : category
        ))
      } else {
        // Create new category
        const newCategory: Category = {
          id: categories.length + 1,
          name,
          description,
          type
        }
        setCategories([...categories, newCategory])
      }
      
      handleCloseDialog()
    } catch (error) {
      console.error("Error saving category:", error)
    }
  }

  const handleDelete = (id: number) => {
    setCategories(categories.filter(category => category.id !== id))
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