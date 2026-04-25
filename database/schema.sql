-- Stock Portfolio Database Schema
-- Database: stock_portfolio_db

CREATE DATABASE IF NOT EXISTS stock_portfolio_db;
USE stock_portfolio_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Portfolios Table
CREATE TABLE IF NOT EXISTS portfolios (
    portfolio_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    portfolio_name VARCHAR(100) NOT NULL,
    risk_profile ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Stocks Table
CREATE TABLE IF NOT EXISTS stocks (
    stock_id INT AUTO_INCREMENT PRIMARY KEY,
    ticker VARCHAR(10) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ticker (ticker),
    INDEX idx_sector (sector)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Market Prices Table (Daily prices)
CREATE TABLE IF NOT EXISTS market_prices (
    price_id INT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    price_date DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE,
    UNIQUE KEY unique_stock_date (stock_id, price_date),
    INDEX idx_price_date (price_date),
    INDEX idx_stock_date (stock_id, price_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    portfolio_id INT NOT NULL,
    stock_id INT NOT NULL,
    transaction_type ENUM('BUY', 'SELL') NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    price_per_share DECIMAL(10, 2) NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (portfolio_id) REFERENCES portfolios(portfolio_id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE,
    INDEX idx_portfolio_id (portfolio_id),
    INDEX idx_stock_id (stock_id),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_portfolio_date (portfolio_id, transaction_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Holdings Table (Maintains current holdings with average buy price)
CREATE TABLE IF NOT EXISTS holdings (
    holding_id INT AUTO_INCREMENT PRIMARY KEY,
    portfolio_id INT NOT NULL,
    stock_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    average_buy_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (portfolio_id) REFERENCES portfolios(portfolio_id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE,
    UNIQUE KEY unique_portfolio_stock (portfolio_id, stock_id),
    INDEX idx_portfolio_id (portfolio_id),
    INDEX idx_stock_id (stock_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Trigger: Update holdings after transaction
DELIMITER //
CREATE TRIGGER update_holdings_after_transaction
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
    IF NEW.transaction_type = 'BUY' THEN
        INSERT INTO holdings (portfolio_id, stock_id, quantity, average_buy_price)
        VALUES (NEW.portfolio_id, NEW.stock_id, NEW.quantity, NEW.price_per_share)
        ON DUPLICATE KEY UPDATE
            average_buy_price = (
                (quantity * average_buy_price + NEW.quantity * NEW.price_per_share) /
                (quantity + NEW.quantity)
            ),
            quantity = quantity + NEW.quantity;
    ELSEIF NEW.transaction_type = 'SELL' THEN
        UPDATE holdings
        SET quantity = quantity - NEW.quantity
        WHERE portfolio_id = NEW.portfolio_id
        AND stock_id = NEW.stock_id
        AND quantity >= NEW.quantity;
        
        -- Delete holding if quantity becomes 0 or less
        DELETE FROM holdings
        WHERE portfolio_id = NEW.portfolio_id
        AND stock_id = NEW.stock_id
        AND quantity <= 0;
    END IF;
END//
DELIMITER ;

-- View: Current Holdings with Latest Prices
CREATE OR REPLACE VIEW holdings_with_prices AS
SELECT 
    h.holding_id,
    h.portfolio_id,
    h.stock_id,
    s.ticker,
    s.company_name,
    s.sector,
    h.quantity,
    h.average_buy_price,
    COALESCE(mp.price, 0) AS current_price,
    (h.quantity * COALESCE(mp.price, 0)) AS current_value,
    (h.quantity * h.average_buy_price) AS invested_amount,
    ((COALESCE(mp.price, 0) - h.average_buy_price) * h.quantity) AS unrealized_pnl
FROM holdings h
INNER JOIN stocks s ON h.stock_id = s.stock_id
LEFT JOIN (
    SELECT stock_id, price
    FROM market_prices mp1
    WHERE price_date = (
        SELECT MAX(price_date)
        FROM market_prices mp2
        WHERE mp2.stock_id = mp1.stock_id
    )
) mp ON h.stock_id = mp.stock_id;
