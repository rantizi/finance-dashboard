import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { asset } from "@/db/schema/asset";
import { eq, and, desc } from "drizzle-orm";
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
    const categoryId = searchParams.get("categoryId");

    // Build conditions array
    const conditions = [eq(asset.userId, session.user.id)];
    
    // Apply category filter if provided
    if (categoryId) {
      conditions.push(eq(asset.categoryId, parseInt(categoryId)));
    }

    // Select query with conditions and ordering
    const query = db.select().from(asset).where(and(...conditions)).orderBy(desc(asset.purchaseDate));

    const result = await query;

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching assets:", error);
    return NextResponse.json({ error: "Failed to fetch assets" }, { status: 500 });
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
    const { name, description, categoryId, purchaseDate, purchaseCost, currentValue, depreciationRate } = body;

    // Validate required fields
    if (!name || !categoryId || !purchaseDate || !purchaseCost) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(asset).values({
      userId: session.user.id,
      name,
      description,
      categoryId: parseInt(categoryId),
      purchaseDate: new Date(purchaseDate),
      purchaseCost: purchaseCost.toString(),
      currentValue: currentValue ? currentValue.toString() : null,
      depreciationRate: depreciationRate ? depreciationRate.toString() : null,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating asset:", error);
    return NextResponse.json({ error: "Failed to create asset" }, { status: 500 });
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
    const { id, name, description, categoryId, purchaseDate, purchaseCost, currentValue, depreciationRate } = body;

    // Validate required fields
    if (!id || !name || !categoryId || !purchaseDate || !purchaseCost) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.update(asset)
      .set({
        name,
        description,
        categoryId: parseInt(categoryId),
        purchaseDate: new Date(purchaseDate),
        purchaseCost: purchaseCost.toString(),
        currentValue: currentValue ? currentValue.toString() : null,
        depreciationRate: depreciationRate ? depreciationRate.toString() : null,
        updatedAt: new Date(),
      })
      .where(and(eq(asset.id, id), eq(asset.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Asset record not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating asset:", error);
    return NextResponse.json({ error: "Failed to update asset" }, { status: 500 });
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
      return NextResponse.json({ error: "Missing asset ID" }, { status: 400 });
    }

    const result = await db.delete(asset)
      .where(and(eq(asset.id, parseInt(id)), eq(asset.userId, session.user.id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Asset record not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Asset record deleted successfully" });
  } catch (error) {
    console.error("Error deleting asset:", error);
    return NextResponse.json({ error: "Failed to delete asset" }, { status: 500 });
  }
}