const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  createTransaction,
  getTransactions
} = require('../controllers/transactionController');
const { transactionValidation } = require('../middleware/validation');

router.use(authenticateToken);

router.post('/', transactionValidation, createTransaction);
router.get('/portfolio/:portfolioId', getTransactions);

module.exports = router;
