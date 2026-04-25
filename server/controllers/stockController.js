const pool = require('../config/database');

const getStocks = async (req, res) => {
  try {
    const { search, sector } = req.query;
    let query = 'SELECT * FROM stocks WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (ticker LIKE ? OR company_name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (sector) {
      query += ' AND sector = ?';
      params.push(sector);
    }

    query += ' ORDER BY ticker ASC';

    const [stocks] = await pool.execute(query, params);
    res.json({ stocks });
  } catch (error) {
    console.error('Get stocks error:', error);
    res.status(500).json({ error: 'Server error fetching stocks' });
  }
};

const getStockById = async (req, res) => {
  try {
    const { stockId } = req.params;

    const [stocks] = await pool.execute(
      'SELECT * FROM stocks WHERE stock_id = ?',
      [stockId]
    );

    if (stocks.length === 0) {
      return res.status(404).json({ error: 'Stock not found' });
    }

    // Get latest price
    const [prices] = await pool.execute(
      `SELECT price, price_date FROM market_prices 
       WHERE stock_id = ? 
       ORDER BY price_date DESC 
       LIMIT 1`,
      [stockId]
    );

    const stock = stocks[0];
    stock.current_price = prices.length > 0 ? prices[0].price : null;
    stock.price_date = prices.length > 0 ? prices[0].price_date : null;

    res.json({ stock });
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ error: 'Server error fetching stock' });
  }
};

const getStockPriceHistory = async (req, res) => {
  try {
    const { stockId } = req.params;
    const { days = 30 } = req.query;

    const [prices] = await pool.execute(
      `SELECT price, price_date FROM market_prices 
       WHERE stock_id = ? 
       ORDER BY price_date DESC 
       LIMIT ?`,
      [stockId, parseInt(days)]
    );

    res.json({ prices: prices.reverse() }); // Reverse to show oldest first
  } catch (error) {
    console.error('Get price history error:', error);
    res.status(500).json({ error: 'Server error fetching price history' });
  }
};

const getSectors = async (req, res) => {
  try {
    const [sectors] = await pool.execute(
      'SELECT DISTINCT sector FROM stocks ORDER BY sector ASC'
    );

    res.json({ sectors: sectors.map(s => s.sector) });
  } catch (error) {
    console.error('Get sectors error:', error);
    res.status(500).json({ error: 'Server error fetching sectors' });
  }
};

module.exports = {
  getStocks,
  getStockById,
  getStockPriceHistory,
  getSectors
};
