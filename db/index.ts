import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// Load environment variables
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/postgres";

const client = postgres(DATABASE_URL);

export const db = drizzle(client);