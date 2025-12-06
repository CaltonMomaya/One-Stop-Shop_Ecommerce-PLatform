'EOF'
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// M-Pesa STK Push
router.post('/mpesa/stk-push', paymentController.initiateStkPush);

// M-Pesa callback webhook (lipana.dev)
router.post('/webhook/lipana', paymentController.handleLipanaWebhook);

// Check payment status
router.get('/status/:transactionId', paymentController.checkPaymentStatus);

module.exports = router;
EOF