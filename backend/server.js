require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const { orderRouter, userRouter } = require('./routes/otherRoutes');

const app = express();
connectDB();

// app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
// REPLACE with this:
app.use(cors({
  origin: '*',
  credentials: false
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRouter);
app.use('/api/admin/users', userRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'E-Commerce API Running' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
