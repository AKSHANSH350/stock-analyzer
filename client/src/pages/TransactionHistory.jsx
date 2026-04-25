import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import './TransactionHistory.css'

const TransactionHistory = () => {
  const { portfolioId } = useParams()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTransactions()
  }, [portfolioId])

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`/api/transactions/portfolio/${portfolioId}`)
      setTransactions(response.data.transactions)
    } catch (error) {
      toast.error('Failed to fetch transactions')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading transactions...</div>
  }

  return (
    <div className="transaction-history">
      <div className="page-header">
        <h1>Transaction History</h1>
        <div className="header-actions">
          <Link to={`/portfolio/${portfolioId}/buy-sell`} className="btn-primary">
            New Transaction
          </Link>
          <Link to={`/portfolio/${portfolioId}`} className="btn-secondary">
            Back to Portfolio
          </Link>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions yet. Start by buying some stocks!</p>
          <Link to={`/portfolio/${portfolioId}/buy-sell`} className="btn-primary">
            Buy Stocks
          </Link>
        </div>
      ) : (
        <div className="transactions-table">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Ticker</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Quantity</th>
                <th>Price/Share</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.transaction_id}>
                  <td>
                    {new Date(transaction.transaction_date).toLocaleDateString()}
                    <br />
                    <small>
                      {new Date(transaction.transaction_date).toLocaleTimeString()}
                    </small>
                  </td>
                  <td>
                    <span className={`transaction-type ${transaction.transaction_type.toLowerCase()}`}>
                      {transaction.transaction_type}
                    </span>
                  </td>
                  <td className="ticker">{transaction.ticker}</td>
                  <td>{transaction.company_name}</td>
                  <td>{transaction.sector}</td>
                  <td>{transaction.quantity}</td>
                  <td>${parseFloat(transaction.price_per_share).toFixed(2)}</td>
                  <td className="amount">
                    ${(transaction.quantity * transaction.price_per_share).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default TransactionHistory
