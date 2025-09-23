import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";

// For server components and API routes - works in both nodejs and edge runtimes
const client = postgres(process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/postgres");

export const db = drizzle(client, { schema });