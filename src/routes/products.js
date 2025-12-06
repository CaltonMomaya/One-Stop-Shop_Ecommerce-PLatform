const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Get all products
router.get('/', productController.getAllProducts);

// Get product by ID
router.get('/:id', productController.getProductById);

// Get new arrivals
router.get('/new/arrivals', productController.getNewArrivals);

// Get products by category
router.get('/category/:category', productController.getByCategory);

// Search products
router.get('/search/:query', productController.searchProducts);

module.exports = router;
