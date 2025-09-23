"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { IconHelp, IconMail, IconMessage, IconPhone, IconSearch } from "@tabler/icons-react"

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  
  const faqs = [
    {
      id: 1,
      category: "account",
      question: "How do I reset my password?",
      answer: "You can reset your password by going to Settings > Security and clicking 'Forgot Password'. You'll receive an email with instructions to reset your password."
    },
    {
      id: 2,
      category: "account",
      question: "How do I update my email address?",
      answer: "To update your email address, go to Settings > Account and update your email field. You'll need to verify the new email address by clicking the verification link sent to your new email."
    },
    {
      id: 3,
      category: "finance",
      question: "How do I categorize my transactions?",
      answer: "You can categorize your transactions by editing them in the respective sections (Income, Expenses, Assets, Investments). Each transaction can be assigned to a category which helps with reporting."
    },
    {
      id: 4,
      category: "finance",
      question: "How do I generate reports?",
      answer: "Navigate to the Reports section in the sidebar. You can select the date range and type of report you want to generate. Reports can be exported as PDF or CSV."
    },
    {
      id: 5,
      category: "billing",
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards including Visa, Mastercard, and American Express. We also support bank transfers and PayPal."
    },
    {
      id: 6,
      category: "billing",
      question: "How do I update my billing information?",
      answer: "You can update your billing information in Settings > Billing. Changes will be reflected in your next billing cycle."
    }
  ]
  
  const categories = [
    { value: "all", label: "All Categories" },
    { value: "account", label: "Account Management" },
    { value: "finance", label: "Financial Tracking" },
    { value: "billing", label: "Billing & Payments" },
    { value: "technical", label: "Technical Issues" }
  ]
  
  const filteredFaqs = faqs.filter(faq => 
    (selectedCategory === "all" || faq.category === selectedCategory) &&
    (faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
     faq.answer.toLowerCase().includes(searchQuery.toLowerCase()))
  )
  
  const handleSubmitSupportRequest = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle support request submission
    console.log("Submitting support request:", { subject, message })
    alert("Your support request has been submitted. We'll get back to you soon!")
    setSubject("")
    setMessage("")
  }
  
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Help & Support</h2>
        <p className="text-muted-foreground">
          Find answers to common questions or get help from our support team
        </p>
      </div>
      
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle>Search Help Center</CardTitle>
          <CardDescription>
            Find answers to your questions quickly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 @md/main:flex-row">
            <div className="relative flex-1">
              <IconSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search for help..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full @md/main:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 gap-6 @xl/main:grid-cols-2">
        {/* FAQ Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Frequently Asked Questions</h3>
          {filteredFaqs.length > 0 ? (
            <div className="space-y-4">
              {filteredFaqs.map(faq => (
                <Card key={faq.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{faq.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">No FAQs found matching your search.</p>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Contact Support */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Contact Support</h3>
          <Card>
            <CardHeader>
              <CardTitle>Get in Touch</CardTitle>
              <CardDescription>
                Can&apos;t find what you&apos;re looking for? Contact our support team
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleSubmitSupportRequest} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your issue in detail..."
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit">Submit Request</Button>
              </form>
              
              <div className="pt-4">
                <h4 className="mb-2 font-medium">Other Ways to Get Help</h4>
                <div className="grid grid-cols-1 gap-2 @sm/main:grid-cols-3">
                  <Button variant="outline" className="h-auto flex-col gap-1 p-4">
                    <IconMail className="h-5 w-5" />
                    <span>Email</span>
                    <span className="text-xs text-muted-foreground">support@financeapp.com</span>
                  </Button>
                  <Button variant="outline" className="h-auto flex-col gap-1 p-4">
                    <IconPhone className="h-5 w-5" />
                    <span>Phone</span>
                    <span className="text-xs text-muted-foreground">+62 21 1234 5678</span>
                  </Button>
                  <Button variant="outline" className="h-auto flex-col gap-1 p-4">
                    <IconMessage className="h-5 w-5" />
                    <span>Live Chat</span>
                    <span className="text-xs text-muted-foreground">Available 24/7</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}