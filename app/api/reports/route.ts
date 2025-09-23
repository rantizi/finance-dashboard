import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { income, expense, incomeCategory, expenseCategory } from "@/db/schema";
import { eq, and, gte, lte, sum, count, desc } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(auth);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const reportType = searchParams.get("reportType") || "profit-loss";

    // Build date filter conditions
    const dateConditions = [];
    if (startDate) {
      dateConditions.push(gte(income.date, new Date(startDate)));
    }
    if (endDate) {
      dateConditions.push(lte(income.date, new Date(endDate)));
    }

    // Build expense date conditions
    const expenseDateConditions = [];
    if (startDate) {
      expenseDateConditions.push(gte(expense.date, new Date(startDate)));
    }
    if (endDate) {
      expenseDateConditions.push(lte(expense.date, new Date(endDate)));
    }

    switch (reportType) {
      case "profit-loss": {
        // Fetch income summary by category
        let incomeQuery = db.select({
          category: incomeCategory.name,
          total: sum(income.amount).mapWith(Number),
        })
        .from(income)
        .leftJoin(incomeCategory, eq(income.categoryId, incomeCategory.id))
        .where(eq(income.userId, session.user.id));

        if (dateConditions.length > 0) {
          incomeQuery = incomeQuery.where(and(...dateConditions));
        }
        
        incomeQuery = incomeQuery.groupBy(incomeCategory.name);

        const incomeByCategory = await incomeQuery;

        // Fetch expense summary by category
        let expenseQuery = db.select({
          category: expenseCategory.name,
          total: sum(expense.amount).mapWith(Number),
        })
        .from(expense)
        .leftJoin(expenseCategory, eq(expense.categoryId, expenseCategory.id))
        .where(eq(expense.userId, session.user.id));

        if (expenseDateConditions.length > 0) {
          expenseQuery = expenseQuery.where(and(...expenseDateConditions));
        }
        
        expenseQuery = expenseQuery.groupBy(expenseCategory.name);

        const expensesByCategory = await expenseQuery;

        // Fetch transactions for detailed view
        const incomeTransactions = await db.select().from(income)
          .where(eq(income.userId, session.user.id));
        
        const expenseTransactions = await db.select().from(expense)
          .where(eq(expense.userId, session.user.id));
          
        // Combine and filter transactions
        const allTransactions = [...incomeTransactions, ...expenseTransactions]
          .filter(tx => {
            if (!startDate && !endDate) return true;
            const txDate = new Date(tx.date);
            const start = startDate ? new Date(startDate) : new Date(0);
            const end = endDate ? new Date(endDate) : new Date();
            return txDate >= start && txDate <= end;
          })
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return NextResponse.json({
          incomeByCategory: incomeByCategory.map(item => ({
            name: item.category || "Uncategorized",
            value: item.total || 0
          })),
          expensesByCategory: expensesByCategory.map(item => ({
            name: item.category || "Uncategorized",
            value: item.total || 0
          })),
          transactions: allTransactions.map(tx => ({
            id: tx.id,
            date: tx.date,
            description: "description" in tx ? tx.description : "",
            type: "amount" in tx ? "income" : "expense",
            category: "categoryId" in tx ? tx.categoryId.toString() : "",
            amount: parseFloat("amount" in tx ? tx.amount : "0")
          }))
        });
      }

      case "cash-flow": {
        // For cash flow, we need monthly data
        // This is a simplified version - in a real app, you'd group by month
        const incomeResult = await db.select({
          total: sum(income.amount).mapWith(Number),
        }).from(income).where(eq(income.userId, session.user.id));

        if (dateConditions.length > 0) {
          incomeResult.where(and(...dateConditions));
        }

        const expenseResult = await db.select({
          total: sum(expense.amount).mapWith(Number),
        }).from(expense).where(eq(expense.userId, session.user.id));

        if (expenseDateConditions.length > 0) {
          expenseResult.where(and(...expenseDateConditions));
        }

        return NextResponse.json({
          cashFlow: {
            income: incomeResult[0]?.total || 0,
            expenses: expenseResult[0]?.total || 0
          }
        });
      }

      default:
        return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}