import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { expense } from "@/db/schema/expense";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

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
    const categoryId = searchParams.get("categoryId");
    const paymentMethod = searchParams.get("paymentMethod");

    // Build conditions array
    const conditions = [eq(expense.userId, session.user.id)];
    
    // Apply date filters if provided
    if (startDate) {
      conditions.push(gte(expense.date, new Date(startDate)));
    }

    if (endDate) {
      conditions.push(lte(expense.date, new Date(endDate)));
    }

    // Apply category filter if provided
    if (categoryId) {
      conditions.push(eq(expense.categoryId, parseInt(categoryId)));
    }

    // Apply payment method filter if provided
    if (paymentMethod) {
      conditions.push(eq(expense.paymentMethod, paymentMethod));
    }

    // Select query with conditions and ordering
    const query = db.select().from(expense).where(and(...conditions)).orderBy(desc(expense.date));

    const result = await query;

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { date, amount, vendor, categoryId, paymentMethod, description, receiptPath } = body;

    // Validate required fields
    if (!date || !amount || !vendor || !categoryId || !paymentMethod) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(expense).values({
      userId: session.user.id,
      date: new Date(date),
      amount: amount.toString(),
      vendor,
      categoryId: parseInt(categoryId),
      paymentMethod,
      description,
      receiptPath,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating expense:", error);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, date, amount, vendor, categoryId, paymentMethod, description, receiptPath } = body;

    // Validate required fields
    if (!id || !date || !amount || !vendor || !categoryId || !paymentMethod) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.update(expense)
      .set({
        date: new Date(date),
        amount: amount.toString(),
        vendor,
        categoryId: parseInt(categoryId),
        paymentMethod,
        description,
        receiptPath,
        updatedAt: new Date(),
      })
      .where(and(eq(expense.id, id), eq(expense.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Expense record not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating expense:", error);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing expense ID" }, { status: 400 });
    }

    const result = await db.delete(expense)
      .where(and(eq(expense.id, parseInt(id)), eq(expense.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Expense record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Expense record deleted successfully" });
  } catch (error) {
    console.error("Error deleting expense:", error);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}