const pool = require('../config/database');

const getPortfolioAnalytics = async (req, res) => {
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

    // Get holdings with prices
    const [holdings] = await pool.execute(
      `SELECT * FROM holdings_with_prices WHERE portfolio_id = ?`,
      [portfolioId]
    );

    // Calculate analytics
    let totalInvested = 0;
    let totalCurrentValue = 0;
    let totalUnrealizedPnl = 0;
    const sectorAllocation = {};
    const stockPerformance = [];

    holdings.forEach(holding => {
      const invested = parseFloat(holding.invested_amount) || 0;
      const current = parseFloat(holding.current_value) || 0;
      const unrealized = parseFloat(holding.unrealized_pnl) || 0;

      totalInvested += invested;
      totalCurrentValue += current;
      totalUnrealizedPnl += unrealized;

      // Sector allocation
      const sector = holding.sector;
      if (!sectorAllocation[sector]) {
        sectorAllocation[sector] = { amount: 0, percentage: 0 };
      }
      sectorAllocation[sector].amount += current;

      // Stock performance
      if (current > 0) {
        const returnPercent = ((current - invested) / invested) * 100;
        stockPerformance.push({
          ticker: holding.ticker,
          company_name: holding.company_name,
          invested: invested,
          current: current,
          pnl: current - invested,
          return_percent: returnPercent
        });
      }
    });

    // Calculate sector percentages
    Object.keys(sectorAllocation).forEach(sector => {
      sectorAllocation[sector].percentage = totalCurrentValue > 0
        ? (sectorAllocation[sector].amount / totalCurrentValue) * 100
        : 0;
    });

    // Calculate realized P/L from transactions
    const [realizedTransactions] = await pool.execute(
      `SELECT 
        SUM(CASE WHEN t.transaction_type = 'SELL' THEN 
          t.quantity * (t.price_per_share - h.average_buy_price)
        ELSE 0 END) as realized_pnl
       FROM transactions t
       LEFT JOIN holdings h ON t.portfolio_id = h.portfolio_id AND t.stock_id = h.stock_id
       WHERE t.portfolio_id = ? AND t.transaction_type = 'SELL'`,
      [portfolioId]
    );

    // Better realized P/L calculation
    const [sellTransactions] = await pool.execute(
      `SELECT t.*, s.ticker
       FROM transactions t
       INNER JOIN stocks s ON t.stock_id = s.stock_id
       WHERE t.portfolio_id = ? AND t.transaction_type = 'SELL'
       ORDER BY t.transaction_date DESC`,
      [portfolioId]
    );

    let realizedPnl = 0;
    for (const sell of sellTransactions) {
      // Get average buy price at time of sell
      const [buyTransactions] = await pool.execute(
        `SELECT SUM(quantity * price_per_share) / SUM(quantity) as avg_price, SUM(quantity) as total_qty
         FROM transactions
         WHERE portfolio_id = ? AND stock_id = ? AND transaction_type = 'BUY'
         AND transaction_date <= ?
         GROUP BY stock_id`,
        [portfolioId, sell.stock_id, sell.transaction_date]
      );

      if (buyTransactions.length > 0) {
        const avgBuyPrice = buyTransactions[0].avg_price;
        realizedPnl += (sell.price_per_share - avgBuyPrice) * sell.quantity;
      }
    }

    // Find top and worst performing stocks
    const sortedPerformance = [...stockPerformance].sort((a, b) => b.return_percent - a.return_percent);
    const topPerformer = sortedPerformance.length > 0 ? sortedPerformance[0] : null;
    const worstPerformer = sortedPerformance.length > 0 ? sortedPerformance[sortedPerformance.length - 1] : null;

    res.json({
      analytics: {
        total_invested: totalInvested,
        current_value: totalCurrentValue,
        total_return: totalCurrentValue - totalInvested,
        total_return_percent: totalInvested > 0 
          ? ((totalCurrentValue - totalInvested) / totalInvested) * 100 
          : 0,
        realized_pnl: realizedPnl,
        unrealized_pnl: totalUnrealizedPnl,
        sector_allocation: sectorAllocation,
        top_performer: topPerformer,
        worst_performer: worstPerformer,
        stock_count: holdings.length
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Server error fetching analytics' });
  }
};

module.exports = {
  getPortfolioAnalytics
};
