import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { income } from "@/db/schema/income";
import { expense } from "@/db/schema/expense";
import { asset } from "@/db/schema/asset";
import { investment } from "@/db/schema/investment";
import { eq, and, gte, lte, sum, count } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateInvestmentPerformance } from "@/lib/finance";

export const runtime = "nodejs";

// Helper function to get the last 6 months
function getLastSixMonths() {
  const months = [];
  const now = new Date();
  
  // Start from 5 months ago to include current month
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      name: date.toLocaleString('default', { month: 'short' }),
      year: date.getFullYear(),
      month: date.getMonth() + 1 // JavaScript months are 0-indexed
    });
  }
  
  return months;
}

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Build date filter conditions
    const dateConditions = [];
    if (startDate) {
      dateConditions.push(gte(income.date, new Date(startDate)));
    }
    if (endDate) {
      dateConditions.push(lte(income.date, new Date(endDate)));
    }

    // Fetch income summary
    let incomeQuery = db.select({
      total: sum(income.amount).mapWith(Number),
      count: count(),
    }).from(income).where(eq(income.userId, session.user.id));

    if (dateConditions.length > 0) {
      incomeQuery = db.select({
        total: sum(income.amount).mapWith(Number),
        count: count(),
      }).from(income).where(and(eq(income.userId, session.user.id), and(...dateConditions)));
    }

    const incomeResult = await incomeQuery;

    // Fetch expense summary
    let expenseQuery = db.select({
      total: sum(expense.amount).mapWith(Number),
      count: count(),
    }).from(expense).where(eq(expense.userId, session.user.id));

    if (dateConditions.length > 0) {
      expenseQuery = db.select({
        total: sum(expense.amount).mapWith(Number),
        count: count(),
      }).from(expense).where(and(eq(expense.userId, session.user.id), and(...dateConditions)));
    }

    const expenseResult = await expenseQuery;

    // Fetch asset summary
    const assetResult = await db.select({
      totalValue: sum(asset.currentValue).mapWith(Number),
      count: count(),
    }).from(asset).where(eq(asset.userId, session.user.id));

    // Fetch investment summary
    const investments = await db.select().from(investment).where(eq(investment.userId, session.user.id));
    
    let totalInvestmentValue = 0;
    let totalInvestmentCost = 0;
    
    investments.forEach(inv => {
      if (inv.currentPrice && inv.quantity) {
        const performance = calculateInvestmentPerformance(
          inv.purchasePrice,
          inv.currentPrice,
          inv.quantity
        );
        totalInvestmentValue += parseFloat(performance.currentValue);
        totalInvestmentCost += parseFloat(performance.costBasis);
      }
    });

    // Calculate net profit/loss
    const totalIncome = incomeResult[0]?.total || 0;
    const totalExpenses = expenseResult[0]?.total || 0;
    const netProfit = totalIncome - totalExpenses;

    // Get recent transactions (last 5)
    const recentIncome = await db.select().from(income)
      .where(eq(income.userId, session.user.id))
      .orderBy(income.date)
      .limit(5);

    const recentExpenses = await db.select().from(expense)
      .where(eq(expense.userId, session.user.id))
      .orderBy(expense.date)
      .limit(5);

    // Combine and sort recent transactions
    const recentTransactions = [
      ...recentIncome.map(item => ({...item, type: "income"})), 
      ...recentExpenses.map(item => ({...item, type: "expense"}))
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    // Get income data for the last 6 months
    const lastSixMonths = getLastSixMonths();
    
    // For demo purposes, we'll create mock data for the last 6 months
    // In a real implementation, you would query the database for actual data
    const incomeTrendData = lastSixMonths.map(month => ({
      name: month.name,
      value: Math.floor(Math.random() * 10000000) + 5000000 // Random value between 5-15 million IDR
    }));

    return NextResponse.json({
      summary: {
        totalIncome,
        totalExpenses,
        netProfit,
        totalAssets: assetResult[0]?.totalValue || 0,
        totalInvestments: totalInvestmentValue,
        investmentGainLoss: totalInvestmentValue - totalInvestmentCost,
      },
      recentTransactions,
      incomeTrend: incomeTrendData
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}