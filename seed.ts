import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { income, incomeCategory } from "@/db/schema/income";
import { expense, expenseCategory } from "@/db/schema/expense";
import { asset, assetCategory } from "@/db/schema/asset";
import { user } from "@/db/schema/auth";
import { eq, sql } from "drizzle-orm";

// Load environment variables
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5433/postgres";

const client = postgres(DATABASE_URL);
const db = drizzle(client);

async function seed() {
  console.log("Seeding database with dummy data...");
  
  // First, check if we have any users
  const users = await db.select().from(user).limit(1);
  
  if (users.length === 0) {
    console.log("No users found. Please create a user first through the application.");
    process.exit(1);
  }
  
  const userId = users[0].id;
  console.log(`Using user ID: ${userId}`);
  
  // Insert income categories if they don't exist
  const incomeCategories = [
    { name: "Salary", description: "Monthly salary" },
    { name: "Freelance", description: "Freelance income" },
    { name: "Investment", description: "Investment returns" },
    { name: "Bonus", description: "Performance bonus" },
    { name: "Other", description: "Other income sources" }
  ];
  
  for (const category of incomeCategories) {
    const existing = await db.select().from(incomeCategory).where(eq(incomeCategory.name, category.name));
    if (existing.length === 0) {
      await db.insert(incomeCategory).values(category);
      console.log(`Inserted income category: ${category.name}`);
    }
  }
  
  // Insert expense categories if they don't exist
  const expenseCategories = [
    { name: "Food", description: "Food and dining expenses" },
    { name: "Transportation", description: "Transportation costs" },
    { name: "Housing", description: "Housing related expenses" },
    { name: "Utilities", description: "Utility bills" },
    { name: "Entertainment", description: "Entertainment expenses" },
    { name: "Healthcare", description: "Medical and health expenses" },
    { name: "Shopping", description: "Shopping and retail expenses" },
    { name: "Other", description: "Other expenses" }
  ];
  
  for (const category of expenseCategories) {
    const existing = await db.select().from(expenseCategory).where(eq(expenseCategory.name, category.name));
    if (existing.length === 0) {
      await db.insert(expenseCategory).values(category);
      console.log(`Inserted expense category: ${category.name}`);
    }
  }
  
  // Insert asset categories if they don't exist
  const assetCategories = [
    { name: "Real Estate", description: "Real estate properties" },
    { name: "Vehicles", description: "Cars, motorcycles, etc." },
    { name: "Electronics", description: "Electronic devices" },
    { name: "Furniture", description: "Furniture and home appliances" },
    { name: "Investments", description: "Financial investments" },
    { name: "Other", description: "Other assets" }
  ];
  
  for (const category of assetCategories) {
    const existing = await db.select().from(assetCategory).where(eq(assetCategory.name, category.name));
    if (existing.length === 0) {
      await db.insert(assetCategory).values(category);
      console.log(`Inserted asset category: ${category.name}`);
    }
  }
  
  // Get category IDs
  const incomeCategoryList = await db.select().from(incomeCategory);
  const expenseCategoryList = await db.select().from(expenseCategory);
  const assetCategoryList = await db.select().from(assetCategory);
  
  // Insert 20 dummy income records
  const incomeData = [];
  for (let i = 0; i < 20; i++) {
    const randomCategory = incomeCategoryList[Math.floor(Math.random() * incomeCategoryList.length)];
    const amount = (Math.random() * 15000000 + 5000000).toFixed(2); // Random amount between 5,000,000 and 20,000,000 IDR
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365)); // Random date within the last year
    
    incomeData.push({
      userId,
      date,
      amount,
      source: `Income Source ${i + 1}`,
      categoryId: randomCategory.id,
      description: `Dummy income record ${i + 1}`,
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`
    });
  }
  
  for (const incomeRecord of incomeData) {
    await db.insert(income).values(incomeRecord);
    console.log(`Inserted income record: ${incomeRecord.source} - ${incomeRecord.amount}`);
  }
  
  // Insert 20 dummy expense records
  const expenseData = [];
  for (let i = 0; i < 20; i++) {
    const randomCategory = expenseCategoryList[Math.floor(Math.random() * expenseCategoryList.length)];
    const amount = (Math.random() * 1000000 + 50000).toFixed(2); // Random amount between 50,000 and 1,050,000 IDR
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365)); // Random date within the last year
    
    expenseData.push({
      userId,
      date,
      amount,
      vendor: `Vendor ${i + 1}`,
      categoryId: randomCategory.id,
      paymentMethod: ["Credit Card", "Debit Card", "Cash", "Bank Transfer"][Math.floor(Math.random() * 4)],
      description: `Dummy expense record ${i + 1}`
    });
  }
  
  for (const expenseRecord of expenseData) {
    await db.insert(expense).values(expenseRecord);
    console.log(`Inserted expense record: ${expenseRecord.vendor} - ${expenseRecord.amount}`);
  }
  
  // Insert 20 dummy asset records
  const assetData = [];
  for (let i = 0; i < 20; i++) {
    const randomCategory = assetCategoryList[Math.floor(Math.random() * assetCategoryList.length)];
    const purchaseCost = (Math.random() * 100000000 + 10000000).toFixed(2); // Random cost between 10,000,000 and 110,000,000 IDR
    const currentValue = (parseFloat(purchaseCost) * (0.7 + Math.random() * 0.6)).toFixed(2); // 70-130% of purchase cost
    const purchaseDate = new Date();
    purchaseDate.setDate(purchaseDate.getDate() - Math.floor(Math.random() * 730)); // Random date within the last 2 years
    
    assetData.push({
      userId,
      name: `Asset ${i + 1}`,
      description: `Dummy asset record ${i + 1}`,
      categoryId: randomCategory.id,
      purchaseDate,
      purchaseCost,
      currentValue,
      depreciationRate: (Math.random() * 10).toFixed(2) // Random depreciation rate 0-10%
    });
  }
  
  for (const assetRecord of assetData) {
    await db.insert(asset).values(assetRecord);
    console.log(`Inserted asset record: ${assetRecord.name} - ${assetRecord.purchaseCost}`);
  }
  
  console.log("Seeding completed successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed process failed:", error);
  process.exit(1);
});