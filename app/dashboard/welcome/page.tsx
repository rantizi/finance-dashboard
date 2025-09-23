"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconBuilding, IconCoin, IconCalendar } from "@tabler/icons-react"
import { useSession } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

interface CompanyProfile {
  companyName: string
  baseCurrency: string
  fiscalYearStart: string
}

export default function WelcomeWizard() {
  const { data: session } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>({
    companyName: "",
    baseCurrency: "IDR",
    fiscalYearStart: new Date().toISOString().split('T')[0]
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      // Save the company profile
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch("/api/company", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(companyProfile),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          throw new Error(data.error || "Failed to save company profile")
        }
        
        // Redirect to dashboard
        router.push("/dashboard")
      } catch (error) {
        console.error("Error saving company profile:", error)
        setError(error instanceof Error ? error.message : "Failed to save company profile")
      } finally {
        setLoading(false)
      }
    }
  }

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleChange = (field: keyof CompanyProfile, value: string) => {
    setCompanyProfile({
      ...companyProfile,
      [field]: value
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Welcome to FinanceDash</CardTitle>
          <CardDescription>
            Let&apos;s set up your company profile to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded bg-red-50 p-3 text-red-700 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}
          
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <IconBuilding className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium">Company Information</h3>
                <p className="text-sm text-muted-foreground">
                  Tell us about your company
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  value={companyProfile.companyName}
                  onChange={(e) => handleChange("companyName", e.target.value)}
                  placeholder="Acme Corporation"
                  required
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <IconCoin className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium">Currency Settings</h3>
                <p className="text-sm text-muted-foreground">
                  Select your base currency
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="baseCurrency">Base Currency</Label>
                <Select value={companyProfile.baseCurrency} onValueChange={(value) => handleChange("baseCurrency", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IDR">IDR - Indonesian Rupiah</SelectItem>
                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                    <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                    <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                    <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <IconCalendar className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium">Fiscal Year</h3>
                <p className="text-sm text-muted-foreground">
                  Set your fiscal year start date
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fiscalYearStart">Fiscal Year Start</Label>
                <Input
                  id="fiscalYearStart"
                  type="date"
                  value={companyProfile.fiscalYearStart}
                  onChange={(e) => handleChange("fiscalYearStart", e.target.value)}
                  required
                />
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={step === 1}
          >
            Previous
          </Button>
          <Button onClick={handleNext} disabled={loading}>
            {loading ? "Saving..." : step === 3 ? "Complete Setup" : "Next"}
          </Button>
        </CardFooter>
        <div className="px-6 pb-6">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 w-2 rounded-full ${s === step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}