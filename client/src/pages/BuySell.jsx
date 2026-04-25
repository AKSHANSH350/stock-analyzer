import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import './BuySell.css'

const BuySell = () => {
  const { portfolioId } = useParams()
  const navigate = useNavigate()
  const [stocks, setStocks] = useState([])
  const [selectedStock, setSelectedStock] = useState(null)
  const [transactionType, setTransactionType] = useState('BUY')
  const [quantity, setQuantity] = useState('')
  const [pricePerShare, setPricePerShare] = useState('')
  const [availableShares, setAvailableShares] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchStocks()
    if (selectedStock) {
      fetchStockPrice()
      if (transactionType === 'SELL') {
        fetchAvailableShares()
      }
    }
  }, [selectedStock, transactionType])

  const fetchStocks = async () => {
    try {
      const response = await axios.get(`/api/stocks?search=${searchTerm}`)
      setStocks(response.data.stocks)
    } catch (error) {
      toast.error('Failed to fetch stocks')
    }
  }

  const fetchStockPrice = async () => {
    if (!selectedStock) return
    try {
      const response = await axios.get(`/api/stocks/${selectedStock.stock_id}`)
      if (response.data.stock.current_price) {
        setPricePerShare(response.data.stock.current_price.toString())
      }
    } catch (error) {
      console.error('Failed to fetch stock price')
    }
  }

  const fetchAvailableShares = async () => {
    if (!selectedStock) return
    try {
      const response = await axios.get(`/api/transactions/portfolio/${portfolioId}`)
      const transactions = response.data.transactions.filter(
        t => t.stock_id === selectedStock.stock_id
      )
      
      let shares = 0;
      transactions.forEach(t => {
        if (t.transaction_type === 'BUY') shares += t.quantity;
        else if (t.transaction_type === 'SELL') shares -= t.quantity;
      });
      
      setAvailableShares(shares > 0 ? shares : 0)
    } catch (error) {
      setAvailableShares(0)
    }
  }

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchStocks()
    }, 300)
    return () => clearTimeout(debounce)
  }, [searchTerm])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStock) {
      toast.error('Please select a stock')
      return
    }

    if (transactionType === 'SELL' && parseInt(quantity) > availableShares) {
      toast.error(`Insufficient shares. Available: ${availableShares}`)
      return
    }

    setLoading(true)
    try {
      await axios.post('/api/transactions', {
        portfolio_id: parseInt(portfolioId),
        stock_id: selectedStock.stock_id,
        transaction_type: transactionType,
        quantity: parseInt(quantity),
        price_per_share: parseFloat(pricePerShare)
      })
      toast.success(`Transaction completed successfully!`)
      navigate(`/portfolio/${portfolioId}`)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Transaction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="buy-sell">
      <div className="page-header">
        <h1>Buy / Sell Stocks</h1>
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="buy-sell-container">
        <div className="form-section">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Transaction Type</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    value="BUY"
                    checked={transactionType === 'BUY'}
                    onChange={(e) => setTransactionType(e.target.value)}
                  />
                  Buy
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="SELL"
                    checked={transactionType === 'SELL'}
                    onChange={(e) => setTransactionType(e.target.value)}
                  />
                  Sell
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Search Stock</label>
              <select
                value={selectedStock?.stock_id || ''}
                onChange={(e) => {
                  const stock = stocks.find(s => s.stock_id === parseInt(e.target.value));
                  setSelectedStock(stock || null);
                }}
                className="stock-select"
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '5px', fontSize: '1rem', backgroundColor: 'white' }}
              >
                <option value="">-- Select a stock --</option>
                {stocks.map((stock) => (
                  <option key={stock.stock_id} value={stock.stock_id}>
                    {stock.ticker} - {stock.company_name}
                  </option>
                ))}
              </select>
            </div>

            {selectedStock && (
              <>
                <div className="selected-stock">
                  <strong>{selectedStock.ticker}</strong> - {selectedStock.company_name}
                  <br />
                  <small>{selectedStock.sector}</small>
                </div>

                {transactionType === 'SELL' && (
                  <div className="info-box">
                    Available Shares: <strong>{availableShares}</strong>
                  </div>
                )}

                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                  {transactionType === 'SELL' && availableShares > 0 && (
                    <small>Max: {availableShares} shares</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Price per Share ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={pricePerShare}
                    onChange={(e) => setPricePerShare(e.target.value)}
                    required
                  />
                </div>

                {quantity && pricePerShare && (
                  <div className="transaction-summary">
                    <div className="summary-row">
                      <span>Total Amount:</span>
                      <strong>${(parseFloat(quantity) * parseFloat(pricePerShare)).toFixed(2)}</strong>
                    </div>
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Processing...' : `${transactionType} Stock`}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

export default BuySell
