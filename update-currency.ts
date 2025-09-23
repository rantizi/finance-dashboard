import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { companyProfile } from "@/db/schema/company";
import { sql } from "drizzle-orm";

// Load environment variables
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/postgres";

const client = postgres(DATABASE_URL);
const db = drizzle(client);

async function updateDefaultCurrency() {
  console.log("Updating default currency to IDR for existing company profiles...");
  
  try {
    // Update all company profiles that still have USD as base currency to IDR
    const result = await db.update(companyProfile)
      .set({ baseCurrency: "IDR" })
      .where(sql`base_currency = 'USD'`);
    
    console.log(`Updated ${result.rowCount} company profiles to use IDR as default currency.`);
    console.log("Update completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error updating default currency:", error);
    process.exit(1);
  }
}

updateDefaultCurrency();