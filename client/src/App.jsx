import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PortfolioDetail from './pages/PortfolioDetail'
import BuySell from './pages/BuySell'
import Analytics from './pages/Analytics'
import TransactionHistory from './pages/TransactionHistory'
import Layout from './components/Layout'

const PrivateRoute = ({ children }) => {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="portfolio/:portfolioId" element={<PortfolioDetail />} />
            <Route path="portfolio/:portfolioId/buy-sell" element={<BuySell />} />
            <Route path="portfolio/:portfolioId/analytics" element={<Analytics />} />
            <Route path="portfolio/:portfolioId/transactions" element={<TransactionHistory />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
