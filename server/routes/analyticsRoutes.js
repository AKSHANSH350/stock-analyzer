const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { getPortfolioAnalytics } = require('../controllers/analyticsController');

router.use(authenticateToken);

router.get('/portfolio/:portfolioId', getPortfolioAnalytics);

module.exports = router;
