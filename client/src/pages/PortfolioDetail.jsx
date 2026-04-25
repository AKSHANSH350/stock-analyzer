import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import './PortfolioDetail.css'

const PortfolioDetail = () => {
  const { portfolioId } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [holdings, setHoldings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPortfolio()
  }, [portfolioId])

  const fetchPortfolio = async () => {
    try {
      const response = await axios.get(`/api/portfolio/${portfolioId}`)
      setPortfolio(response.data.portfolio)
      setHoldings(response.data.holdings || [])
    } catch (error) {
      toast.error('Failed to fetch portfolio')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  if (!portfolio) {
    return <div className="error">Portfolio not found</div>
  }

  const totalInvested = holdings.reduce((sum, h) => sum + parseFloat(h.invested_amount || 0), 0)
  const totalCurrent = holdings.reduce((sum, h) => sum + parseFloat(h.current_value || 0), 0)
  const totalPnl = totalCurrent - totalInvested
  const totalPnlPercent = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0

  return (
    <div className="portfolio-detail">
      <div className="portfolio-header">
        <div>
          <h1>{portfolio.portfolio_name}</h1>
          <span className={`risk-badge risk-${portfolio.risk_profile.toLowerCase()}`}>
            {portfolio.risk_profile} Risk
          </span>
        </div>
        <div className="header-actions">
          <Link to={`/portfolio/${portfolioId}/buy-sell`} className="btn-primary">
            Buy/Sell Stocks
          </Link>
          <Link to={`/portfolio/${portfolioId}/analytics`} className="btn-secondary">
            View Analytics
          </Link>
        </div>
      </div>

      <div className="portfolio-summary">
        <div className="summary-card">
          <div className="summary-label">Total Invested</div>
          <div className="summary-value">${totalInvested.toFixed(2)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Current Value</div>
          <div className="summary-value">${totalCurrent.toFixed(2)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Total P/L</div>
          <div className={`summary-value ${totalPnl >= 0 ? 'positive' : 'negative'}`}>
            ${totalPnl.toFixed(2)} ({totalPnlPercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      <div className="holdings-section">
        <h2>Holdings</h2>
        {holdings.length === 0 ? (
          <div className="empty-state">
            <p>No holdings yet. Start by buying some stocks!</p>
            <Link to={`/portfolio/${portfolioId}/buy-sell`} className="btn-primary">
              Buy Stocks
            </Link>
          </div>
        ) : (
          <div className="holdings-table">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <th>Sector</th>
                  <th>Quantity</th>
                  <th>Avg Buy Price</th>
                  <th>Current Price</th>
                  <th>Invested</th>
                  <th>Current Value</th>
                  <th>P/L</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => {
                  const pnl = parseFloat(holding.unrealized_pnl || 0)
                  const pnlPercent = parseFloat(holding.average_buy_price) > 0
                    ? ((parseFloat(holding.current_price || 0) - parseFloat(holding.average_buy_price)) / parseFloat(holding.average_buy_price)) * 100
                    : 0
                  return (
                    <tr key={holding.holding_id}>
                      <td className="ticker">{holding.ticker}</td>
                      <td>{holding.company_name}</td>
                      <td>{holding.sector}</td>
                      <td>{holding.quantity}</td>
                      <td>${parseFloat(holding.average_buy_price).toFixed(2)}</td>
                      <td>${parseFloat(holding.current_price || 0).toFixed(2)}</td>
                      <td>${parseFloat(holding.invested_amount).toFixed(2)}</td>
                      <td>${parseFloat(holding.current_value || 0).toFixed(2)}</td>
                      <td className={pnl >= 0 ? 'positive' : 'negative'}>
                        ${pnl.toFixed(2)} ({pnlPercent.toFixed(2)}%)
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="portfolio-actions">
        <Link to={`/portfolio/${portfolioId}/transactions`} className="btn-link">
          View Transaction History
        </Link>
      </div>
    </div>
  )
}

export default PortfolioDetail
