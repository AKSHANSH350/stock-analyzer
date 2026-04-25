const pool = require('../config/database');

const createTransaction = async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const { portfolio_id, stock_id, transaction_type, quantity, price_per_share } = req.body;
    const userId = req.user.userId;

    // Verify portfolio belongs to user
    const [portfolios] = await connection.execute(
      'SELECT * FROM portfolios WHERE portfolio_id = ? AND user_id = ?',
      [portfolio_id, userId]
    );

    if (portfolios.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    // For SELL transactions, check if user has enough shares
    if (transaction_type === 'SELL') {
      const [holdings] = await connection.execute(
        'SELECT quantity FROM holdings WHERE portfolio_id = ? AND stock_id = ?',
        [portfolio_id, stock_id]
      );

      if (holdings.length === 0 || holdings[0].quantity < quantity) {
        await connection.rollback();
        return res.status(400).json({ 
          error: 'Insufficient shares to sell',
          available: holdings.length > 0 ? holdings[0].quantity : 0
        });
      }
    }

    // Insert transaction
    const [result] = await connection.execute(
      `INSERT INTO transactions (portfolio_id, stock_id, transaction_type, quantity, price_per_share)
       VALUES (?, ?, ?, ?, ?)`,
      [portfolio_id, stock_id, transaction_type, quantity, price_per_share]
    );

    // Holdings are updated automatically via database triggers

    await connection.commit();

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction: {
        transaction_id: result.insertId,
        portfolio_id,
        stock_id,
        transaction_type,
        quantity,
        price_per_share
      }
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Server error creating transaction' });
  } finally {
    if (connection) connection.release();
  }
};

const getTransactions = async (req, res) => {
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

    const [transactions] = await pool.execute(
      `SELECT t.*, s.ticker, s.company_name, s.sector
       FROM transactions t
       INNER JOIN stocks s ON t.stock_id = s.stock_id
       WHERE t.portfolio_id = ?
       ORDER BY t.transaction_date DESC`,
      [portfolioId]
    );

    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Server error fetching transactions' });
  }
};

module.exports = {
  createTransaction,
  getTransactions
};
