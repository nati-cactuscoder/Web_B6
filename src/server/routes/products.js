// routes/products.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Публичные маршруты
router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);
router.get('/category/:categoryId', productController.getProductsByCategory);

module.exports = router;