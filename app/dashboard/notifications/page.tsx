"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { IconBell, IconMail, IconDeviceMobile, IconReceipt, IconTrendingUp, IconCalendar } from "@tabler/icons-react"

export default function NotificationsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(false)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [transactionAlerts, setTransactionAlerts] = useState(true)
  const [budgetAlerts, setBudgetAlerts] = useState(true)
  const [reportNotifications, setReportNotifications] = useState(true)
  const [marketingEmails, setMarketingEmails] = useState(false)
  
  const handleSavePreferences = () => {
    // Save notification preferences
    console.log("Saving notification preferences:", {
      emailNotifications,
      pushNotifications,
      smsNotifications,
      transactionAlerts,
      budgetAlerts,
      reportNotifications,
      marketingEmails
    })
    alert("Notification preferences saved successfully!")
  }
  
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Notifications</h2>
        <p className="text-muted-foreground">
          Configure how you receive notifications
        </p>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        {/* Notification Channels */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Channels</CardTitle>
            <CardDescription>
              Choose how you want to receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconMail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                </div>
                <Switch
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconDeviceMobile className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications in your browser
                    </p>
                  </div>
                </div>
                <Switch
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconDeviceMobile className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via text message
                    </p>
                  </div>
                </div>
                <Switch
                  checked={smsNotifications}
                  onCheckedChange={setSmsNotifications}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Notification Types */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Types</CardTitle>
            <CardDescription>
              Select which types of notifications you want to receive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconTrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Transaction Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Get notified about new transactions
                    </p>
                  </div>
                </div>
                <Switch
                  checked={transactionAlerts}
                  onCheckedChange={setTransactionAlerts}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconBell className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Budget Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Get notified when you exceed budget limits
                    </p>
                  </div>
                </div>
                <Switch
                  checked={budgetAlerts}
                  onCheckedChange={setBudgetAlerts}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconReceipt className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Monthly Reports</p>
                    <p className="text-sm text-muted-foreground">
                      Receive monthly financial summaries
                    </p>
                  </div>
                </div>
                <Switch
                  checked={reportNotifications}
                  onCheckedChange={setReportNotifications}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <IconMail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">Marketing Emails</p>
                    <p className="text-sm text-muted-foreground">
                      Receive product updates and tips
                    </p>
                  </div>
                </div>
                <Switch
                  checked={marketingEmails}
                  onCheckedChange={setMarketingEmails}
                />
              </div>
            </div>
            
            <Button onClick={handleSavePreferences}>Save Preferences</Button>
          </CardContent>
        </Card>
        
        {/* Notification Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Schedule</CardTitle>
            <CardDescription>
              Set when you want to receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 @md/main:grid-cols-2">
              <div className="space-y-2">
                <Label>Quiet Hours</Label>
                <div className="flex gap-2">
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>10:00 PM</option>
                    <option>11:00 PM</option>
                    <option>No quiet hours</option>
                  </select>
                  <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>7:00 AM</option>
                    <option>8:00 AM</option>
                    <option>9:00 AM</option>
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Don&apos;t send notifications during these hours
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>Weekly Summary</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Monday</option>
                  <option>Sunday</option>
                  <option>Friday</option>
                </select>
                <p className="text-sm text-muted-foreground">
                  Day of the week for weekly summaries
                </p>
              </div>
            </div>
            <Button variant="outline">Save Schedule</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}