const pool = require('../config/database');

const createPortfolio = async (req, res) => {
  try {
    const { portfolio_name, risk_profile } = req.body;
    const userId = req.user.userId;

    const [result] = await pool.execute(
      'INSERT INTO portfolios (user_id, portfolio_name, risk_profile) VALUES (?, ?, ?)',
      [userId, portfolio_name, risk_profile || 'Medium']
    );

    res.status(201).json({
      message: 'Portfolio created successfully',
      portfolio: {
        portfolio_id: result.insertId,
        portfolio_name,
        risk_profile: risk_profile || 'Medium'
      }
    });
  } catch (error) {
    console.error('Create portfolio error:', error);
    res.status(500).json({ error: 'Server error creating portfolio' });
  }
};

const getPortfolios = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [portfolios] = await pool.execute(
      `SELECT p.portfolio_id, p.portfolio_name, p.risk_profile, p.created_at,
       COUNT(DISTINCT h.stock_id) as stock_count,
       COALESCE(SUM(h.quantity * h.average_buy_price), 0) as total_invested
       FROM portfolios p
       LEFT JOIN holdings h ON p.portfolio_id = h.portfolio_id
       WHERE p.user_id = ?
       GROUP BY p.portfolio_id
       ORDER BY p.created_at DESC`,
      [userId]
    );

    res.json({ portfolios });
  } catch (error) {
    console.error('Get portfolios error:', error);
    res.status(500).json({ error: 'Server error fetching portfolios' });
  }
};

const getPortfolioById = async (req, res) => {
  try {
    const { portfolioId } = req.params;
    const userId = req.user.userId;

    // Verify portfolio belongs to user
    const [portfolios] = await pool.execute(
      'SELECT * FROM portfolios WHERE portfolio_id = ? AND user_id = ?',
      [portfolioId, userId]
    );

    if (portfolios.length === 0) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    // Get holdings with current prices
    const [holdings] = await pool.execute(
      `SELECT * FROM holdings_with_prices WHERE portfolio_id = ?`,
      [portfolioId]
    );

    res.json({
      portfolio: portfolios[0],
      holdings
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Server error fetching portfolio' });
  }
};

const deletePortfolio = async (req, res) => {
  try {
    const { portfolioId } = req.params;
    const userId = req.user.userId;

    // Verify portfolio belongs to user
    const [portfolios] = await pool.execute(
      'SELECT * FROM portfolios WHERE portfolio_id = ? AND user_id = ?',
      [portfolioId, userId]
    );

    if (portfolios.length === 0) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    await pool.execute('DELETE FROM portfolios WHERE portfolio_id = ?', [portfolioId]);

    res.json({ message: 'Portfolio deleted successfully' });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'Server error deleting portfolio' });
  }
};

module.exports = {
  createPortfolio,
  getPortfolios,
  getPortfolioById,
  deletePortfolio
};
