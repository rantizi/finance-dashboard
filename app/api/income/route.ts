import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { income } from "@/db/schema/income";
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

    // Build conditions array
    const conditions = [eq(income.userId, session.user.id)];
    
    // Apply date filters if provided
    if (startDate) {
      conditions.push(gte(income.date, new Date(startDate)));
    }

    if (endDate) {
      conditions.push(lte(income.date, new Date(endDate)));
    }

    // Apply category filter if provided
    if (categoryId) {
      conditions.push(eq(income.categoryId, parseInt(categoryId)));
    }

    // Select query with conditions and ordering
    const query = db.select().from(income).where(and(...conditions)).orderBy(desc(income.date));

    const result = await query;

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching income:", error);
    return NextResponse.json({ error: "Failed to fetch income" }, { status: 500 });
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
    const { date, amount, source, categoryId, description, invoiceNumber } = body;

    // Validate required fields
    if (!date || !amount || !source || !categoryId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(income).values({
      userId: session.user.id,
      date: new Date(date),
      amount: amount.toString(),
      source,
      categoryId: parseInt(categoryId),
      description,
      invoiceNumber,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating income:", error);
    return NextResponse.json({ error: "Failed to create income" }, { status: 500 });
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
    const { id, date, amount, source, categoryId, description, invoiceNumber } = body;

    // Validate required fields
    if (!id || !date || !amount || !source || !categoryId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.update(income)
      .set({
        date: new Date(date),
        amount: amount.toString(),
        source,
        categoryId: parseInt(categoryId),
        description,
        invoiceNumber,
        updatedAt: new Date(),
      })
      .where(and(eq(income.id, id), eq(income.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Income record not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating income:", error);
    return NextResponse.json({ error: "Failed to update income" }, { status: 500 });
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
      return NextResponse.json({ error: "Missing income ID" }, { status: 400 });
    }

    const result = await db.delete(income)
      .where(and(eq(income.id, parseInt(id)), eq(income.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Income record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Income record deleted successfully" });
  } catch (error) {
    console.error("Error deleting income:", error);
    return NextResponse.json({ error: "Failed to delete income" }, { status: 500 });
  }
}