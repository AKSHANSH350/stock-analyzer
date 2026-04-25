const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const registerValidation = [
  body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors
];

const portfolioValidation = [
  body('portfolio_name').trim().isLength({ min: 1, max: 100 }).withMessage('Portfolio name required'),
  body('risk_profile').isIn(['Low', 'Medium', 'High']).withMessage('Risk profile must be Low, Medium, or High'),
  handleValidationErrors
];

const transactionValidation = [
  body('stock_id').isInt().withMessage('Valid stock_id required'),
  body('transaction_type').isIn(['BUY', 'SELL']).withMessage('Transaction type must be BUY or SELL'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('price_per_share').isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  handleValidationErrors
];

module.exports = {
  registerValidation,
  loginValidation,
  portfolioValidation,
  transactionValidation,
  handleValidationErrors
};
