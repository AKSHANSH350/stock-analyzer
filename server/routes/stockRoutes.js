const express = require('express');
const router = express.Router();
const {
  getStocks,
  getStockById,
  getStockPriceHistory,
  getSectors
} = require('../controllers/stockController');

router.get('/', getStocks);
router.get('/sectors', getSectors);
router.get('/:stockId', getStockById);
router.get('/:stockId/history', getStockPriceHistory);

module.exports = router;
