"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { format } from "date-fns"
import { IconSearch, IconTrendingUp, IconTrendingDown, IconBuildingBank, IconPigMoney, IconCategory, IconFileDescription } from "@tabler/icons-react"
import { formatCurrency } from "@/lib/finance"

interface SearchResult {
  id: number
  type: string
  title: string
  description: string
  amount: number
  date: string
  category: string
}

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Mock data for search results
  const mockData = [
    {
      id: 1,
      type: "income",
      title: "Salary Payment - September",
      description: "Monthly salary from primary employer",
      amount: 15000000,
      date: "2023-09-30",
      category: "Salary"
    },
    {
      id: 2,
      type: "expense",
      title: "Office Rent - September",
      description: "Monthly office space rental",
      amount: 5000000,
      date: "2023-09-01",
      category: "Housing"
    },
    {
      id: 3,
      type: "asset",
      title: "Company Laptop",
      description: "MacBook Pro for development team",
      amount: 25000000,
      date: "2023-09-15",
      category: "Electronics"
    },
    {
      id: 4,
      type: "investment",
      title: "Stock Purchase - BBCA",
      description: "Bank Central Asia shares",
      amount: 10000000,
      date: "2023-09-20",
      category: "Stocks"
    },
    {
      id: 5,
      type: "income",
      title: "Freelance Project Payment",
      description: "Website development for client",
      amount: 7500000,
      date: "2023-09-10",
      category: "Freelance"
    },
    {
      id: 6,
      type: "expense",
      title: "Team Lunch",
      description: "Monthly team building lunch",
      amount: 500000,
      date: "2023-09-25",
      category: "Food"
    }
  ]
  
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    
    setIsLoading(true)
    
    // Simulate API call delay
    setTimeout(() => {
      const results = mockData.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setSearchResults(results)
      setIsLoading(false)
    }, 500)
  }
  
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "income": return <IconTrendingUp className="h-4 w-4 text-green-500" />
      case "expense": return <IconTrendingDown className="h-4 w-4 text-red-500" />
      case "asset": return <IconBuildingBank className="h-4 w-4 text-blue-500" />
      case "investment": return <IconPigMoney className="h-4 w-4 text-purple-500" />
      default: return <IconFileDescription className="h-4 w-4" />
    }
  }
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case "income": return "text-green-600 dark:text-green-400"
      case "expense": return "text-red-600 dark:text-red-400"
      case "asset": return "text-blue-600 dark:text-blue-400"
      case "investment": return "text-purple-600 dark:text-purple-400"
      default: return "text-muted-foreground"
    }
  }
  
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Search</h2>
        <p className="text-muted-foreground">
          Search across all your financial records
        </p>
      </div>
      
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle>Search Financial Records</CardTitle>
          <CardDescription>
            Find transactions, assets, and investments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 @md/main:flex-row">
            <div className="relative flex-1">
              <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by title, description, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Search Results */}
      {searchQuery && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
            <CardDescription>
              {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} found for &quot;{searchQuery}&quot;
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-4">
                {searchResults.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        {getTypeIcon(item.type)}
                      </div>
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.description} • {format(new Date(item.date), "MMM dd, yyyy")} • {item.category}
                        </p>
                      </div>
                    </div>
                    <div className={`text-right font-medium ${getTypeColor(item.type)}`}>
                      {item.type === "expense" ? "-" : ""}{formatCurrency(item.amount)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">No results found for &quot;{searchQuery}&quot;. Try different keywords.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Search Tips */}
      {!searchQuery && (
        <Card>
          <CardHeader>
            <CardTitle>Search Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 @md/main:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium">Search by:</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  <li>Transaction titles</li>
                  <li>Descriptions</li>
                  <li>Categories</li>
                  <li>Amounts</li>
                  <li>Dates</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Examples:</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  <li>&quot;Salary&quot; - Find all salary payments</li>
                  <li>&quot;Office rent&quot; - Find rent expenses</li>
                  <li>&quot;Laptop&quot; - Find asset purchases</li>
                  <li>&quot;September&quot; - Find September transactions</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}