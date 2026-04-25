# Quick Setup Guide

## ✅ Step 1: Dependencies Installed
- ✅ Root dependencies installed
- ✅ Client dependencies installed
- ✅ .env file created

## 📝 Step 2: Configure Environment Variables

Edit the `.env` file in the root directory with your MySQL credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=stock_portfolio_db

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

**Important:** Replace:
- `your_mysql_password_here` with your actual MySQL root password
- `your_super_secret_jwt_key_change_this_in_production` with a random string (for security)

## 🗄️ Step 3: Set Up MySQL Database

### Option A: Using MySQL Command Line

1. **Login to MySQL:**
   ```bash
   mysql -u root -p
   ```
   (Enter your MySQL password when prompted)

2. **Run the schema file:**
   ```sql
   source /Users/harsh/Desktop/stock\ analyser/database/schema.sql
   ```
   
   Or from the project directory:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. **Load seed data (optional but recommended):**
   ```bash
   mysql -u root -p < database/seed.sql
   ```

### Option B: Using MySQL Workbench or phpMyAdmin

1. Open MySQL Workbench/phpMyAdmin
2. Create a new database named `stock_portfolio_db`
3. Open and run `database/schema.sql`
4. (Optional) Run `database/seed.sql` for sample data

## 🚀 Step 4: Start the Application

Once the database is set up, run:

```bash
npm run dev
```

This will start:
- **Backend server** on `http://localhost:5000`
- **Frontend** on `http://localhost:3000`

Open your browser and go to: **http://localhost:3000**

## 🎯 Step 5: First Steps

1. **Register a new account** or login
2. **Create a portfolio** from the dashboard
3. **Buy some stocks** to test the application
4. **View analytics** to see portfolio performance

## ❓ Troubleshooting

### Database Connection Error
- Verify MySQL is running: `brew services list` (if using Homebrew)
- Check your password in `.env` file
- Ensure database `stock_portfolio_db` exists

### Port Already in Use
- Change `PORT` in `.env` for backend
- Change port in `client/vite.config.js` for frontend

### Module Not Found
- Run `npm install` again in root directory
- Run `npm install` again in `client/` directory

## 📚 Full Documentation

See `README.md` for complete documentation and API details.
