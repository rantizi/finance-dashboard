"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/finance"

interface ChartData {
  name: string
  value: number
}

interface FinancialChartProps {
  type: "bar" | "line" | "pie"
  data: ChartData[]
  title: string
  description?: string
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82ca9d"]

export function FinancialChart({ type, data, title, description }: FinancialChartProps) {
  const renderChart = () => {
    switch (type) {
      case "bar":
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis tickFormatter={(value) => {
              // For IDR, we want to show "Rp" instead of numbers
              if (formatCurrency(value, "IDR").startsWith("Rp")) {
                return formatCurrency(value, "IDR").replace(/\d/g, "").replace("Rp", "Rp").trim();
              }
              return formatCurrency(value).replace(/\d/g, "").replace("$", "");
            }} />
            <Tooltip formatter={(value) => [formatCurrency(Number(value), "IDR"), "Amount"]} />
            <Bar dataKey="value" fill="#8884d8" />
          </BarChart>
        )
      case "line":
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis tickFormatter={(value) => {
              // For IDR, we want to show "Rp" instead of numbers
              if (formatCurrency(value, "IDR").startsWith("Rp")) {
                return formatCurrency(value, "IDR").replace(/\d/g, "").replace("Rp", "Rp").trim();
              }
              return formatCurrency(value).replace(/\d/g, "").replace("$", "");
            }} />
            <Tooltip formatter={(value) => [formatCurrency(Number(value), "IDR"), "Amount"]} />
            <Line type="monotone" dataKey="value" stroke="#8884d8" activeDot={{ r: 8 }} />
          </LineChart>
        )
      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [formatCurrency(Number(value), "IDR"), "Amount"]} />
          </PieChart>
        )
      default:
        return null
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}