import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// For server components and API routes
const pool = new Pool({
  connectionString: "postgresql://postgres:postgres@localhost:5433/postgres",
});

const db = drizzle(pool);

async function testConnection() {
  try {
    console.log("Testing database connection...");
    const result = await db.execute("SELECT 1");
    console.log("Database connection successful!", result);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await pool.end();
  }
}

testConnection();