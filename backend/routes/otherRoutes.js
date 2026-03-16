const express = require('express');
const orderRouter = express.Router();
const userRouter = express.Router();
const { createOrder, getMyOrders, getOrder, payOrder, adminGetOrders, updateOrderStatus, deleteOrder, getDashboardStats } = require('../controllers/orderController');
const { getUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, admin } = require('../middleware/auth');

// Orders
orderRouter.post('/', protect, createOrder);
orderRouter.get('/my', protect, getMyOrders);
orderRouter.get('/admin/all', protect, admin, adminGetOrders);
orderRouter.get('/admin/stats', protect, admin, getDashboardStats);
orderRouter.get('/:id', protect, getOrder);
orderRouter.put('/:id/pay', protect, payOrder);
orderRouter.put('/admin/:id/status', protect, admin, updateOrderStatus);
orderRouter.delete('/admin/:id', protect, admin, deleteOrder);

// Users (admin)
userRouter.get('/', protect, admin, getUsers);
userRouter.get('/:id', protect, admin, getUser);
userRouter.put('/:id', protect, admin, updateUser);
userRouter.delete('/:id', protect, admin, deleteUser);

module.exports = { orderRouter, userRouter };
