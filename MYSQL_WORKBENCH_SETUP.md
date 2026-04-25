# MySQL Workbench Setup Guide

## Step-by-Step Instructions

### Step 1: Open MySQL Workbench
1. Launch **MySQL Workbench** on your Mac
2. Connect to your MySQL server (usually `localhost:3306` with root user)

### Step 2: Create the Database
1. In MySQL Workbench, click on the **SQL Editor** tab (or press `Cmd + Shift + E`)
2. In the query window, type or paste:
   ```sql
   CREATE DATABASE IF NOT EXISTS stock_portfolio_db;
   USE stock_portfolio_db;
   ```
3. Click the **Execute** button (⚡ lightning bolt icon) or press `Cmd + Enter`
4. You should see "Query OK" messages

### Step 3: Run the Schema File
1. In MySQL Workbench, go to **File → Open SQL Script**
2. Navigate to: `/Users/harsh/Desktop/stock analyser/database/schema.sql`
3. Click **Open**
4. The SQL script will open in a new tab
5. Make sure `stock_portfolio_db` is selected in the schema dropdown (top right)
6. Click **Execute** (⚡) or press `Cmd + Enter`
7. Wait for all statements to execute (you'll see "Query OK" for each table/trigger)

### Step 4: Run the Seed Data (Optional but Recommended)
1. Go to **File → Open SQL Script**
2. Navigate to: `/Users/harsh/Desktop/stock analyser/database/seed.sql`
3. Click **Open**
4. Make sure `stock_portfolio_db` is selected in the schema dropdown
5. Click **Execute** (⚡) or press `Cmd + Enter`
6. This will populate the database with sample stocks and prices

### Step 5: Verify the Setup
1. In the left sidebar, expand **Schemas**
2. Expand `stock_portfolio_db`
3. Expand **Tables**
4. You should see these tables:
   - ✅ users
   - ✅ portfolios
   - ✅ stocks
   - ✅ market_prices
   - ✅ transactions
   - ✅ holdings

5. To verify data was loaded, right-click on `stocks` table → **Select Rows - Limit 1000**
   - You should see sample stocks like AAPL, GOOGL, MSFT, etc.

### Step 6: Update .env File
Make sure your `.env` file has the correct database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=stock_portfolio_db
```

## Troubleshooting

### Error: "Access denied for user"
- Check your MySQL root password in the `.env` file
- Make sure you're using the correct password

### Error: "Table already exists"
- The database might already be set up
- You can drop and recreate: `DROP DATABASE stock_portfolio_db;` then run schema again

### Can't find the SQL files
- Full paths:
  - Schema: `/Users/harsh/Desktop/stock analyser/database/schema.sql`
  - Seed: `/Users/harsh/Desktop/stock analyser/database/seed.sql`

## Next Steps

Once the database is set up:
1. Make sure your `.env` file has correct MySQL credentials
2. Start the application: `npm run dev`
3. Open browser: `http://localhost:3000`
