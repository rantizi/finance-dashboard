"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconBuilding, IconCoin, IconCalendar } from "@tabler/icons-react"

interface CompanyProfile {
  companyName: string
  baseCurrency: string
  fiscalYearStart: string
}

export default function WelcomeWizard() {
  const [step, setStep] = useState(1)
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>({
    companyName: "",
    baseCurrency: "USD",
    fiscalYearStart: new Date().toISOString().split('T')[0]
  })

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      // In a real app, this would save the company profile
      console.log("Company profile:", companyProfile)
      // Redirect to dashboard or show completion message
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
            Let's set up your company profile to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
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
          <Button onClick={handleNext}>
            {step === 3 ? "Complete Setup" : "Next"}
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