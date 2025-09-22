
### **Project Overview: Company Financial Manager**

This application is a full-stack, containerized web application designed to provide a comprehensive overview and management tool for your company's finances. It will track income, expenses, assets, and investments in one centralized, secure platform.

**Technology Stack:**
*   **Frontend:** Next.js 14 (App Router), Tailwind CSS, shadcn/ui components
*   **Backend:** Next.js API Routes (Server Actions/Route Handlers)
*   **ORM & Database:** Drizzle ORM, PostgreSQL
*   **Infrastructure:** Docker & Docker Compose

---

### **Application Flow & User Experience**

1.  **Authentication & Onboarding:**
    *   The user lands on a login page. New users can register an account.
    *   Upon first login, a welcome wizard guides them to set up core company information (company name, base currency, fiscal year start).

2.  **Dashboard (Primary Hub):**
    *   After logging in, the user is presented with a comprehensive dashboard.
    *   This view displays high-level, at-a-glance information through widgets and charts:
        *   **Summary Cards:** Current cash balance, total revenue (MTD/YTD), total expenses (MTD/YTD), net profit/loss.
        *   **Key Charts:** Income vs. Expenses trend chart (monthly), expense breakdown by category (pie chart).
        *   **Recent Activity Feed:** A list of the most recent transactions (both income and expenses).
        *   **Quick Actions:** Buttons to quickly "Add Income" or "Log Expense."

3.  **Core Module Navigation:**
    *   A sidebar navigation allows the user to dive deeper into each financial module.

---

### **Key Features & Modules**

#### 1. **Income Management**
*   **Purpose:** Track all sources of company revenue.
*   **Features:**
    *   **CRUD Operations:** Create, view, update, and delete income records.
    *   **Data Fields:** Date, amount, source (e.g., Client A, Product Sales), category (e.g., Service Revenue, Product Sales), description, invoice/reference number (optional file attachment).
    *   **Views:** List view with filtering (by date range, source, category) and a table for detailed analysis.

#### 2. **Expense Management**
*   **Purpose:** Log and categorize all company expenditures.
*   **Features:**
    *   **CRUD Operations:** Create, view, update, and delete expense records.
    *   **Data Fields:** Date, amount, vendor/payee, category (e.g., Office Supplies, Software, Salaries), payment method (Cash, Bank Transfer, Credit Card), description, receipt attachment.
    *   **Views:** List view with advanced filtering and sorting. Crucial for tracking budgets and cost centers.

#### 3. **Asset Tracking**
*   **Purpose:** Maintain a register of company-owned assets and their value.
*   **Features:**
    *   **CRUD Operations:** Add, view, update, and remove assets.
    *   **Data Fields:** Asset name, description, category (e.g., Equipment, Vehicle, Property), purchase date, purchase cost, current estimated value, depreciation rate.
    *   **Views:** A catalog view of all assets, showing key details and total net worth from assets.

#### 4. **Investment Portfolio Tracking**
*   **Purpose:** Monitor the performance of company investments (stocks, bonds, crypto, etc.).
*   **Features:**
    *   **CRUD Operations:** Add investment holdings and update them.
    *   **Data Fields:** Investment name (e.g., AAPL, BTC), type (Stock, Bond, Crypto), purchase date, quantity, purchase price, current market price (manual entry or potential future API integration).
    *   **Automated Calculation:** The system automatically calculates total cost basis, current value, and unrealized gain/loss.
    *   **Views:** A portfolio view showing a summary of performance and individual holdings.

#### 5. **Reporting & Analytics**
*   **Purpose:** Generate insightful reports for financial decision-making.
*   **Features:**
    *   **Profit & Loss Statement:** Filter by date range to see revenue, expenses, and net profit.
    *   **Balance Sheet Snapshot:** Provides a view of Assets (Cash + Asset Value + Investment Value) vs. Liabilities & Equity on a specific date.
    *   **Customizable Charts:** Interactive charts to visualize cash flow over time, expense categorization, and income sources.
    *   **Data Export:** Ability to export reports (e.g., filtered transactions) to CSV or PDF.

#### 6. **System Administration**
*   **Purpose:** Manage the fundamental data structures of the application.
*   **Features:**
    *   **Category Management:** Create and manage custom categories for Income, Expenses, and Assets.
    *   **User Settings:** Update company profile, change currency, etc.

---

### **Technical Architecture Flow with Docker**

The entire application will be run using Docker Compose, typically defined in a `docker-compose.yml` file.

1.  **Multi-Container Setup:**
    *   **`app` Service (Next.js):** This container runs the Next.js application. It handles both the frontend serving and the backend API logic.
    *   **`db` Service (PostgreSQL):** This container runs the PostgreSQL database, storing all application data.

2.  **Development Workflow:**
    *   You run `docker-compose up --build`.
    *   The `db` service starts first. Drizzle ORM can be configured to run migrations automatically on startup to ensure the database schema is up-to-date.
    *   The `app` service (Next.js) starts, connects to the PostgreSQL database via Drizzle, and becomes available at `http://localhost:3000`.

3.  **Data Flow:**
    *   **UI Interaction:** User interacts with a shadcn/ui component (e.g., clicks "Save" on a form).
    *   **Server Action/API Call:** The frontend calls a Next.js Server Action (or API Route).
    *   **ORM Layer:** The Server Action uses Drizzle ORM to construct and execute a SQL query (e.g., `INSERT INTO expenses ...`).
    *   **Database:** PostgreSQL processes the query and returns the result.
    *   **Revalidation:** The UI re-fetches data or re-renders to show the updated information (using Next.js's revalidation features).

This structure provides a robust, modern, and maintainable foundation for your company's financial management system.