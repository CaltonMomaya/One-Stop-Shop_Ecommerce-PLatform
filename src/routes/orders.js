'EOF'
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Create new order
router.post('/', orderController.createOrder);

// Get order by ID
router.get('/:id', orderController.getOrderById);

// Get user's orders by phone number
router.get('/user/:userId', orderController.getUserOrders);

module.exports = router;
EOF
