const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const aiController = require('../controllers/ai.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { validateRequest } = require('../middlewares/validate.middleware');

const router = express.Router();

// Rate limiter: max 15 requests per 1 minute
const aiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 15,
  message: {
    status: 'error',
    message: 'Too many messages sent. Please wait a moment before sending more.'
  }
});

router.use(protect);
router.use(restrictTo('patient'));

router.get('/history', aiController.getChatHistory);
router.delete('/history', aiController.deleteChatHistory);

router.post(
  '/chat',
  aiRateLimiter,
  [
    body('message').notEmpty().withMessage('Message is required').isString()
  ],
  validateRequest,
  aiController.generateResponse
);

module.exports = router;
