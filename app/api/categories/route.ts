import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { incomeCategory } from "@/db/schema/income";
import { expenseCategory } from "@/db/schema/expense";
import { assetCategory } from "@/db/schema/asset";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

// Income Categories
export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoryType = searchParams.get("type");

    let result;

    switch (categoryType) {
      case "income":
        result = await db.select().from(incomeCategory).orderBy(desc(incomeCategory.name));
        break;
      case "expense":
        result = await db.select().from(expenseCategory).orderBy(desc(expenseCategory.name));
        break;
      case "asset":
        result = await db.select().from(assetCategory).orderBy(desc(assetCategory.name));
        break;
      case null:
      case undefined:
        // Return all categories when no type is specified
        const incomeCategories = await db.select().from(incomeCategory).orderBy(desc(incomeCategory.name));
        const expenseCategories = await db.select().from(expenseCategory).orderBy(desc(expenseCategory.name));
        const assetCategories = await db.select().from(assetCategory).orderBy(desc(assetCategory.name));
        
        // Add type information to each category and create unique IDs
        const allCategories = [
          ...incomeCategories.map((cat) => ({ ...cat, id: `income-${cat.id}`, type: "income" })),
          ...expenseCategories.map((cat) => ({ ...cat, id: `expense-${cat.id}`, type: "expense" })),
          ...assetCategories.map((cat) => ({ ...cat, id: `asset-${cat.id}`, type: "asset" }))
        ];
        
        return NextResponse.json(allCategories);
      default:
        return NextResponse.json({ error: "Invalid category type" }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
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
    const { type, name, description } = body;

    // Validate required fields
    if (!type || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let result;

    switch (type) {
      case "income":
        result = await db.insert(incomeCategory).values({
          name,
          description,
        }).returning();
        break;
      case "expense":
        result = await db.insert(expenseCategory).values({
          name,
          description,
        }).returning();
        break;
      case "asset":
        result = await db.insert(assetCategory).values({
          name,
          description,
        }).returning();
        break;
      default:
        return NextResponse.json({ error: "Invalid category type" }, { status: 400 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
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
    const { id, type, name, description } = body;

    // Validate required fields
    if (!id || !type || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let result;

    switch (type) {
      case "income":
        result = await db.update(incomeCategory).set({
          name,
          description,
          updatedAt: new Date(),
        }).where(eq(incomeCategory.id, id)).returning();
        break;
      case "expense":
        result = await db.update(expenseCategory).set({
          name,
          description,
          updatedAt: new Date(),
        }).where(eq(expenseCategory.id, id)).returning();
        break;
      case "asset":
        result = await db.update(assetCategory).set({
          name,
          description,
          updatedAt: new Date(),
        }).where(eq(assetCategory.id, id)).returning();
        break;
      default:
        return NextResponse.json({ error: "Invalid category type" }, { status: 400 });
    }

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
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
    const type = searchParams.get("type");

    if (!id || !type) {
      return NextResponse.json({ error: "Missing category ID or type" }, { status: 400 });
    }

    let result;

    switch (type) {
      case "income":
        result = await db.delete(incomeCategory).where(eq(incomeCategory.id, parseInt(id))).returning();
        break;
      case "expense":
        result = await db.delete(expenseCategory).where(eq(expenseCategory.id, parseInt(id))).returning();
        break;
      case "asset":
        result = await db.delete(assetCategory).where(eq(assetCategory.id, parseInt(id))).returning();
        break;
      default:
        return NextResponse.json({ error: "Invalid category type" }, { status: 400 });
    }

    if (result.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}