import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { companyProfile } from "@/db/schema/company";
import { eq } from "drizzle-orm";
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

    const result = await db.select()
      .from(companyProfile)
      .where(eq(companyProfile.userId, session.user.id))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error fetching company profile:", error);
    return NextResponse.json({ error: "Failed to fetch company profile" }, { status: 500 });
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
    const { companyName, baseCurrency, fiscalYearStart } = body;

    // Validate required fields
    if (!companyName || !baseCurrency || !fiscalYearStart) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if company profile already exists
    const existingProfile = await db.select()
      .from(companyProfile)
      .where(eq(companyProfile.userId, session.user.id))
      .limit(1);

    if (existingProfile.length > 0) {
      return NextResponse.json({ error: "Company profile already exists" }, { status: 400 });
    }

    const result = await db.insert(companyProfile).values({
      userId: session.user.id,
      companyName,
      baseCurrency,
      fiscalYearStart: new Date(fiscalYearStart),
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating company profile:", error);
    return NextResponse.json({ error: "Failed to create company profile" }, { status: 500 });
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
    const { companyName, baseCurrency, fiscalYearStart } = body;

    // Validate required fields
    if (!companyName || !baseCurrency || !fiscalYearStart) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.update(companyProfile)
      .set({
        companyName,
        baseCurrency,
        fiscalYearStart: new Date(fiscalYearStart),
        updatedAt: new Date(),
      })
      .where(eq(companyProfile.userId, session.user.id))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating company profile:", error);
    return NextResponse.json({ error: "Failed to update company profile" }, { status: 500 });
  }
}