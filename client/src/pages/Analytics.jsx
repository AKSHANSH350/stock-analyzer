import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import './Analytics.css'

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a']

const Analytics = () => {
  const { portfolioId } = useParams()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [portfolioId])

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`/api/analytics/portfolio/${portfolioId}`)
      setAnalytics(response.data.analytics)
    } catch (error) {
      toast.error('Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading analytics...</div>
  }

  if (!analytics) {
    return <div className="error">No analytics data available</div>
  }

  const sectorData = Object.entries(analytics.sector_allocation || {}).map(([sector, data]) => ({
    name: sector,
    value: parseFloat(data.percentage.toFixed(2))
  }))

  return (
    <div className="analytics">
      <div className="page-header">
        <h1>Portfolio Analytics</h1>
        <Link to={`/portfolio/${portfolioId}`} className="btn-secondary">
          Back to Portfolio
        </Link>
      </div>

      <div className="analytics-grid">
        <div className="metric-card">
          <div className="metric-label">Total Invested</div>
          <div className="metric-value">
            ${parseFloat(analytics.total_invested).toFixed(2)}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Current Value</div>
          <div className="metric-value">
            ${parseFloat(analytics.current_value).toFixed(2)}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Total Return</div>
          <div className={`metric-value ${analytics.total_return >= 0 ? 'positive' : 'negative'}`}>
            ${parseFloat(analytics.total_return).toFixed(2)} ({analytics.total_return_percent.toFixed(2)}%)
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Realized P/L</div>
          <div className={`metric-value ${analytics.realized_pnl >= 0 ? 'positive' : 'negative'}`}>
            ${parseFloat(analytics.realized_pnl).toFixed(2)}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Unrealized P/L</div>
          <div className={`metric-value ${analytics.unrealized_pnl >= 0 ? 'positive' : 'negative'}`}>
            ${parseFloat(analytics.unrealized_pnl).toFixed(2)}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Number of Stocks</div>
          <div className="metric-value">{analytics.stock_count}</div>
        </div>
      </div>

      {analytics.top_performer && (
        <div className="performance-section">
          <div className="performance-card positive">
            <h3>Top Performer</h3>
            <div className="performance-details">
              <div className="performance-ticker">{analytics.top_performer.ticker}</div>
              <div className="performance-name">{analytics.top_performer.company_name}</div>
              <div className="performance-return">
                +{analytics.top_performer.return_percent.toFixed(2)}%
              </div>
              <div className="performance-amount">
                ${analytics.top_performer.pnl.toFixed(2)}
              </div>
            </div>
          </div>

          {analytics.worst_performer && (
            <div className="performance-card negative">
              <h3>Worst Performer</h3>
              <div className="performance-details">
                <div className="performance-ticker">{analytics.worst_performer.ticker}</div>
                <div className="performance-name">{analytics.worst_performer.company_name}</div>
                <div className="performance-return">
                  {analytics.worst_performer.return_percent.toFixed(2)}%
                </div>
                <div className="performance-amount">
                  ${analytics.worst_performer.pnl.toFixed(2)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {sectorData.length > 0 && (
        <div className="chart-section">
          <h2>Sector Allocation</h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={sectorData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {sectorData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="sector-breakdown">
        <h2>Sector Breakdown</h2>
        <div className="sector-list">
          {Object.entries(analytics.sector_allocation || {}).map(([sector, data]) => (
            <div key={sector} className="sector-item">
              <div className="sector-name">{sector}</div>
              <div className="sector-bar">
                <div
                  className="sector-fill"
                  style={{ width: `${data.percentage}%` }}
                />
              </div>
              <div className="sector-percentage">{data.percentage.toFixed(2)}%</div>
              <div className="sector-amount">${parseFloat(data.amount).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Analytics
