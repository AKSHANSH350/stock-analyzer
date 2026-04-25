import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import './Dashboard.css'

const Dashboard = () => {
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [portfolioName, setPortfolioName] = useState('')
  const [riskProfile, setRiskProfile] = useState('Medium')
  const navigate = useNavigate()

  useEffect(() => {
    fetchPortfolios()
  }, [])

  const fetchPortfolios = async () => {
    try {
      const response = await axios.get('/api/portfolio')
      setPortfolios(response.data.portfolios)
    } catch (error) {
      toast.error('Failed to fetch portfolios')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePortfolio = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post('/api/portfolio', {
        portfolio_name: portfolioName,
        risk_profile: riskProfile
      })
      toast.success('Portfolio created successfully!')
      setShowCreateModal(false)
      setPortfolioName('')
      setRiskProfile('Medium')
      fetchPortfolios()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create portfolio')
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Portfolios</h1>
        <button
          className="btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Portfolio
        </button>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Portfolio</h2>
            <form onSubmit={handleCreatePortfolio}>
              <div className="form-group">
                <label>Portfolio Name</label>
                <input
                  type="text"
                  value={portfolioName}
                  onChange={(e) => setPortfolioName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Risk Profile</label>
                <select
                  value={riskProfile}
                  onChange={(e) => setRiskProfile(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {portfolios.length === 0 ? (
        <div className="empty-state">
          <p>No portfolios yet. Create your first portfolio to get started!</p>
        </div>
      ) : (
        <div className="portfolios-grid">
          {portfolios.map((portfolio) => (
            <div key={portfolio.portfolio_id} className="portfolio-card">
              <div className="portfolio-header">
                <h3>{portfolio.portfolio_name}</h3>
                <span className={`risk-badge risk-${portfolio.risk_profile.toLowerCase()}`}>
                  {portfolio.risk_profile}
                </span>
              </div>
              <div className="portfolio-stats">
                <div className="stat">
                  <span className="stat-label">Stocks</span>
                  <span className="stat-value">{portfolio.stock_count || 0}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Invested</span>
                  <span className="stat-value">
                    ${parseFloat(portfolio.total_invested || 0).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="portfolio-actions">
                <Link
                  to={`/portfolio/${portfolio.portfolio_id}`}
                  className="btn-link"
                >
                  View Details
                </Link>
                <Link
                  to={`/portfolio/${portfolio.portfolio_id}/analytics`}
                  className="btn-link-secondary"
                >
                  Analytics
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
