// const express = require('express');
// const router = express.Router();
// const { getProducts, getProduct, getCategories, createProduct, updateProduct, deleteProduct, adminGetProducts, addReview } = require('../controllers/productController');
// const { protect, admin } = require('../middleware/auth');

// // Public
// router.get('/', getProducts);
// router.get('/categories', getCategories);
// router.get('/:id', getProduct);
// router.post('/:id/reviews', protect, addReview);

// // Admin
// router.get('/admin/all', protect, admin, adminGetProducts);
// router.post('/admin/create', protect, admin, createProduct);
// router.put('/admin/:id', protect, admin, updateProduct);
// router.delete('/admin/:id', protect, admin, deleteProduct);

// module.exports = router;

const express = require('express');
const router = express.Router();
const { 
  getProducts, 
  getProduct, 
  getCategories, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  adminGetProducts, 
  addReview 
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/auth');

// Public — categories MUST be before /:id
router.get('/categories', getCategories);
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/:id/reviews', protect, addReview);

// Admin
router.get('/admin/all', protect, admin, adminGetProducts);
router.post('/admin/create', protect, admin, createProduct);
router.put('/admin/:id', protect, admin, updateProduct);
router.delete('/admin/:id', protect, admin, deleteProduct);

module.exports = router;