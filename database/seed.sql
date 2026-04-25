-- Seed Data for Stock Portfolio Database

USE stock_portfolio_db;

-- Insert Sample Stocks
INSERT INTO stocks (ticker, company_name, sector) VALUES
('AAPL', 'Apple Inc.', 'Technology'),
('GOOGL', 'Alphabet Inc.', 'Technology'),
('MSFT', 'Microsoft Corporation', 'Technology'),
('AMZN', 'Amazon.com Inc.', 'Consumer Cyclical'),
('TSLA', 'Tesla Inc.', 'Consumer Cyclical'),
('META', 'Meta Platforms Inc.', 'Technology'),
('NVDA', 'NVIDIA Corporation', 'Technology'),
('JPM', 'JPMorgan Chase & Co.', 'Financial Services'),
('V', 'Visa Inc.', 'Financial Services'),
('JNJ', 'Johnson & Johnson', 'Healthcare'),
('WMT', 'Walmart Inc.', 'Consumer Defensive'),
('PG', 'Procter & Gamble Co.', 'Consumer Defensive'),
('MA', 'Mastercard Inc.', 'Financial Services'),
('UNH', 'UnitedHealth Group Inc.', 'Healthcare'),
('HD', 'The Home Depot Inc.', 'Consumer Cyclical')
ON DUPLICATE KEY UPDATE company_name = VALUES(company_name);

-- Insert Sample Market Prices (Last 30 days for each stock)
-- Note: These are example prices. In production, you'd fetch real data.

-- Get stock IDs for reference
SET @AAPL_ID = (SELECT stock_id FROM stocks WHERE ticker = 'AAPL');
SET @GOOGL_ID = (SELECT stock_id FROM stocks WHERE ticker = 'GOOGL');
SET @MSFT_ID = (SELECT stock_id FROM stocks WHERE ticker = 'MSFT');
SET @AMZN_ID = (SELECT stock_id FROM stocks WHERE ticker = 'AMZN');
SET @TSLA_ID = (SELECT stock_id FROM stocks WHERE ticker = 'TSLA');
SET @META_ID = (SELECT stock_id FROM stocks WHERE ticker = 'META');
SET @NVDA_ID = (SELECT stock_id FROM stocks WHERE ticker = 'NVDA');
SET @JPM_ID = (SELECT stock_id FROM stocks WHERE ticker = 'JPM');
SET @V_ID = (SELECT stock_id FROM stocks WHERE ticker = 'V');
SET @JNJ_ID = (SELECT stock_id FROM stocks WHERE ticker = 'JNJ');
SET @WMT_ID = (SELECT stock_id FROM stocks WHERE ticker = 'WMT');
SET @PG_ID = (SELECT stock_id FROM stocks WHERE ticker = 'PG');
SET @MA_ID = (SELECT stock_id FROM stocks WHERE ticker = 'MA');
SET @UNH_ID = (SELECT stock_id FROM stocks WHERE ticker = 'UNH');
SET @HD_ID = (SELECT stock_id FROM stocks WHERE ticker = 'HD');

-- Insert latest prices (today's date)
INSERT INTO market_prices (stock_id, price_date, price) VALUES
(@AAPL_ID, CURDATE(), 175.50),
(@GOOGL_ID, CURDATE(), 142.30),
(@MSFT_ID, CURDATE(), 378.85),
(@AMZN_ID, CURDATE(), 145.20),
(@TSLA_ID, CURDATE(), 248.50),
(@META_ID, CURDATE(), 312.75),
(@NVDA_ID, CURDATE(), 485.20),
(@JPM_ID, CURDATE(), 158.40),
(@V_ID, CURDATE(), 250.30),
(@JNJ_ID, CURDATE(), 162.80),
(@WMT_ID, CURDATE(), 165.20),
(@PG_ID, CURDATE(), 158.90),
(@MA_ID, CURDATE(), 425.60),
(@UNH_ID, CURDATE(), 525.40),
(@HD_ID, CURDATE(), 342.10)
ON DUPLICATE KEY UPDATE price = VALUES(price);

-- Insert historical prices (last 7 days for demo)
INSERT INTO market_prices (stock_id, price_date, price) VALUES
(@AAPL_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 174.20),
(@AAPL_ID, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 173.80),
(@AAPL_ID, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 175.10),
(@GOOGL_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 141.50),
(@GOOGL_ID, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 142.10),
(@MSFT_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 377.20),
(@MSFT_ID, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 379.10),
(@AMZN_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 144.50),
(@TSLA_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 247.80),
(@META_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 311.20),
(@NVDA_ID, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 483.50)
ON DUPLICATE KEY UPDATE price = VALUES(price);
