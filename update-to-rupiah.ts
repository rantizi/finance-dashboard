import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { income } from "@/db/schema/income";
import { expense } from "@/db/schema/expense";
import { asset } from "@/db/schema/asset";
import { companyProfile } from "@/db/schema/company";
import { sql } from "drizzle-orm";

// Load environment variables
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/postgres";

const client = postgres(DATABASE_URL);
const db = drizzle(client);

async function updateToRupiah() {
  console.log("Updating existing data to Rupiah values...");
  
  try {
    // Update company profiles to use IDR currency
    const companyResult = await db.update(companyProfile)
      .set({ baseCurrency: "IDR" })
      .where(sql`base_currency = 'USD'`);
    
    console.log(`Updated ${companyResult.rowCount} company profiles to use IDR currency.`);
    
    // Note: For existing income, expense, and asset data, we would normally need to convert
    // the values from USD to IDR. However, since this is dummy data, we'll just update
    // the company profile to use IDR as the base currency.
    
    console.log("Update completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error updating to Rupiah:", error);
    process.exit(1);
  }
}

updateToRupiah();