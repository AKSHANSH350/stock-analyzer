# Stock Portfolio & Risk Analysis Web Application

A complete full-stack web application for managing stock portfolios, tracking investments, and analyzing portfolio performance with risk assessment.

## Tech Stack

- **Backend**: Node.js + Express
- **Database**: MySQL
- **Frontend**: React (Vite)
- **Authentication**: JWT + bcrypt
- **Charts**: Recharts

## Features

### 1. Authentication
- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Protected routes

### 2. Portfolio Management
- Create multiple portfolios
- Assign risk profiles (Low/Medium/High)
- View portfolio details and holdings

### 3. Stock Management
- Browse available stocks
- Search stocks by ticker or company name
- View stock details and price history
- Filter by sector

### 4. Transactions
- BUY and SELL operations
- Automatic holdings updates
- Database transactions for data integrity
- Validation to prevent selling more shares than owned

### 5. Analytics Dashboard
- Total invested amount
- Current portfolio value
- Realized and unrealized profit/loss
- Sector allocation with charts
- Top and worst performing stocks
- Visual charts and graphs

### 6. Transaction History
- Complete transaction log
- Filter by portfolio
- Detailed transaction information

## Project Structure

```
stock analyser/
├── server/
│   ├── config/
│   │   └── database.js          # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── portfolioController.js
│   │   ├── stockController.js
│   │   ├── transactionController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   └── validation.js        # Request validation
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── portfolioRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── analyticsRoutes.js
│   └── index.js                 # Express server entry point
├── client/
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   ├── context/             # React context (Auth)
│   │   ├── pages/               # Page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── database/
│   ├── schema.sql               # Database schema
│   └── seed.sql                 # Seed data
├── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd "stock analyser"

# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### Step 2: Database Setup

1. **Start MySQL Server**

   Make sure your MySQL server is running.

2. **Create Database and Tables**

   ```bash
   # Login to MySQL
   mysql -u root -p

   # Run the schema file
   source database/schema.sql

   # (Optional) Load seed data
   source database/seed.sql
   ```

   Or run directly:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed.sql
   ```

### Step 3: Environment Configuration

1. **Create `.env` file in the root directory:**

   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` with your database credentials:**

   ```env
   PORT=5000
   NODE_ENV=development

   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=stock_portfolio_db

   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   ```

   **Important**: Change `JWT_SECRET` to a strong random string in production!

### Step 4: Run the Application

#### Option 1: Run Both Server and Client Together

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend dev server on `http://localhost:3000`

#### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Portfolios
- `GET /api/portfolio` - Get all user portfolios
- `POST /api/portfolio` - Create new portfolio
- `GET /api/portfolio/:portfolioId` - Get portfolio details
- `DELETE /api/portfolio/:portfolioId` - Delete portfolio

### Stocks
- `GET /api/stocks` - Get all stocks (with search and sector filters)
- `GET /api/stocks/sectors` - Get all sectors
- `GET /api/stocks/:stockId` - Get stock details
- `GET /api/stocks/:stockId/history` - Get price history

### Transactions
- `POST /api/transactions` - Create transaction (BUY/SELL)
- `GET /api/transactions/portfolio/:portfolioId` - Get portfolio transactions

### Analytics
- `GET /api/analytics/portfolio/:portfolioId` - Get portfolio analytics

**Note**: All routes except `/api/auth/*` and `/api/stocks/*` require authentication.

## Database Schema

The database includes:

- **users** - User accounts
- **portfolios** - User portfolios with risk profiles
- **stocks** - Stock information (ticker, company, sector)
- **market_prices** - Daily stock prices
- **transactions** - Buy/sell transactions
- **holdings** - Current portfolio holdings with average buy price

### Key Features:
- Foreign key constraints for data integrity
- Indexes on frequently queried columns
- Triggers for automatic holdings updates
- Normalized structure (3NF)

## Usage Guide

### 1. Register/Login
- Create a new account or login with existing credentials

### 2. Create Portfolio
- Click "Create Portfolio" on the dashboard
- Enter portfolio name and select risk profile

### 3. Buy Stocks
- Navigate to portfolio details
- Click "Buy/Sell Stocks"
- Search and select a stock
- Enter quantity and price
- Submit transaction

### 4. View Analytics
- Click "View Analytics" on portfolio card
- See comprehensive portfolio metrics
- View sector allocation charts
- Check top/worst performers

### 5. Transaction History
- View all transactions for a portfolio
- See complete transaction details

## Production Deployment

### Environment Variables
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure production database credentials
- Set up proper CORS settings

### Build Frontend
```bash
cd client
npm run build
```

The built files will be in `client/dist/`. Serve these with a static file server or configure Express to serve them.

### Security Considerations
- Use HTTPS in production
- Implement rate limiting
- Add input sanitization
- Use environment variables for secrets
- Implement proper error handling
- Add database connection pooling limits

## Troubleshooting

### Database Connection Issues
- Verify MySQL server is running
- Check database credentials in `.env`
- Ensure database `stock_portfolio_db` exists

### Port Already in Use
- Change `PORT` in `.env` for backend
- Change port in `client/vite.config.js` for frontend

### Module Not Found Errors
- Run `npm install` in both root and client directories
- Clear `node_modules` and reinstall if needed

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!
