const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  createPortfolio,
  getPortfolios,
  getPortfolioById,
  deletePortfolio
} = require('../controllers/portfolioController');
const { portfolioValidation } = require('../middleware/validation');

router.use(authenticateToken);

router.post('/', portfolioValidation, createPortfolio);
router.get('/', getPortfolios);
router.get('/:portfolioId', getPortfolioById);
router.delete('/:portfolioId', deletePortfolio);

module.exports = router;
