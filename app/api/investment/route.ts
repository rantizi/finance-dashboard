import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { investment } from "@/db/schema/investment";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateInvestmentPerformance } from "@/lib/finance";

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
    const type = searchParams.get("type");

    // Build conditions array
    const conditions = [eq(investment.userId, session.user.id)];
    
    // Apply type filter if provided
    if (type) {
      conditions.push(eq(investment.type, type));
    }

    // Select query with conditions and ordering
    const query = db.select().from(investment).where(and(...conditions)).orderBy(desc(investment.purchaseDate));
    const result = await query;

    // Add calculated performance data
    const investmentsWithPerformance = result.map(inv => {
      if (inv.currentPrice && inv.purchasePrice && inv.quantity) {
        const performance = calculateInvestmentPerformance(
          inv.purchasePrice,
          inv.currentPrice,
          inv.quantity
        );
        return {
          ...inv,
          performance,
        };
      }
      return inv;
    });

    return NextResponse.json(investmentsWithPerformance);
  } catch (error) {
    console.error("Error fetching investments:", error);
    return NextResponse.json({ error: "Failed to fetch investments" }, { status: 500 });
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
    const { name, type, purchaseDate, quantity, purchasePrice, currentPrice } = body;

    // Validate required fields
    if (!name || !type || !purchaseDate || !quantity || !purchasePrice) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(investment).values({
      userId: session.user.id,
      name,
      type,
      purchaseDate: new Date(purchaseDate),
      quantity: quantity.toString(),
      purchasePrice: purchasePrice.toString(),
      currentPrice: currentPrice ? currentPrice.toString() : null,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating investment:", error);
    return NextResponse.json({ error: "Failed to create investment" }, { status: 500 });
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
    const { id, name, type, purchaseDate, quantity, purchasePrice, currentPrice } = body;

    // Validate required fields
    if (!id || !name || !type || !purchaseDate || !quantity || !purchasePrice) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.update(investment)
      .set({
        name,
        type,
        purchaseDate: new Date(purchaseDate),
        quantity: quantity.toString(),
        purchasePrice: purchasePrice.toString(),
        currentPrice: currentPrice ? currentPrice.toString() : null,
        updatedAt: new Date(),
      })
      .where(and(eq(investment.id, id), eq(investment.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Investment record not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating investment:", error);
    return NextResponse.json({ error: "Failed to update investment" }, { status: 500 });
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
      return NextResponse.json({ error: "Missing investment ID" }, { status: 400 });
    }

    const result = await db.delete(investment)
      .where(and(eq(investment.id, parseInt(id)), eq(investment.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Investment record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Investment record deleted successfully" });
  } catch (error) {
    console.error("Error deleting investment:", error);
    return NextResponse.json({ error: "Failed to delete investment" }, { status: 500 });
  }
}