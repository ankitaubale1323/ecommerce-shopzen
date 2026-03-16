require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB Connected');
};

const USERS = [
  { name: 'Admin User', email: 'admin@shopzen.com', password: 'admin123', role: 'admin' },
  { name: 'John Doe', email: 'user@shopzen.com', password: 'user123', role: 'user' },
];

const PRODUCTS = [
  { name: 'Sony WH-1000XM5 Headphones', description: 'Industry-leading noise canceling with exceptional sound quality. 30 hour battery life, touch sensor controls, and Speak-to-Chat technology.', price: 24990, originalPrice: 34990, category: 'Electronics', brand: 'Sony', stock: 50, featured: true, rating: 4.8, numReviews: 124, images: ['https://placehold.co/600x600/1a1a2e/white?text=Sony+Headphones'] },
  { name: 'Apple AirPods Pro (2nd Gen)', description: 'Active Noise Cancellation, Adaptive Transparency, Personalized Spatial Audio with dynamic head tracking. MagSafe Charging Case.', price: 19900, originalPrice: 26900, category: 'Electronics', brand: 'Apple', stock: 30, featured: true, rating: 4.9, numReviews: 243, images: ['https://placehold.co/600x600/f0f0f0/333?text=AirPods+Pro'] },
  { name: 'Samsung 4K QLED Smart TV 55"', description: 'Quantum Processor 4K, 100% Color Volume with Quantum Dot, Motion Xcelerator Turbo+, Multi View.', price: 64990, originalPrice: 89990, category: 'Electronics', brand: 'Samsung', stock: 15, featured: true, rating: 4.7, numReviews: 89, images: ['https://placehold.co/600x600/2c3e50/white?text=Samsung+TV'] },
  { name: 'Nike Air Max 270 Sneakers', description: 'The Nike Air Max 270 features Nike\'s biggest heel Air unit yet for an incredibly light, comfortable ride.', price: 7995, originalPrice: 12995, category: 'Clothing', brand: 'Nike', stock: 100, featured: true, rating: 4.6, numReviews: 178, images: ['https://placehold.co/600x600/ff6b35/white?text=Nike+Air+Max'] },
  { name: 'Levi\'s 511 Slim Fit Jeans', description: 'Classic slim fit jeans with a modern cut. Made from stretch denim for all-day comfort. Available in multiple washes.', price: 2999, originalPrice: 4999, category: 'Clothing', brand: 'Levi\'s', stock: 200, rating: 4.4, numReviews: 312, images: ['https://placehold.co/600x600/1e3a5f/white?text=Levis+Jeans'] },
  { name: 'The Psychology of Money', description: 'Timeless lessons on wealth, greed, and happiness. A deep exploration of the ways people think about money.', price: 399, originalPrice: 599, category: 'Books', brand: 'Harriman House', stock: 500, featured: true, rating: 4.9, numReviews: 892, images: ['https://placehold.co/600x600/2d6a4f/white?text=Psychology+Money'] },
  { name: 'Atomic Habits', description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. The #1 New York Times bestseller by James Clear.', price: 449, originalPrice: 799, category: 'Books', brand: 'Penguin', stock: 300, rating: 4.8, numReviews: 1243, images: ['https://placehold.co/600x600/023e8a/white?text=Atomic+Habits'] },
  { name: 'Instant Pot Duo 7-in-1', description: 'Electric pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker & warmer. 6 quart capacity.', price: 6999, originalPrice: 9999, category: 'Home & Garden', brand: 'Instant Pot', stock: 75, featured: true, rating: 4.7, numReviews: 456, images: ['https://placehold.co/600x600/7b2d8b/white?text=Instant+Pot'] },
  { name: 'Yoga Mat Premium 6mm', description: 'Non-slip, eco-friendly TPE yoga mat with alignment lines. Perfect for yoga, pilates, and floor exercises.', price: 1299, originalPrice: 1999, category: 'Sports', brand: 'HealthFit', stock: 150, rating: 4.5, numReviews: 234, images: ['https://placehold.co/600x600/52b788/white?text=Yoga+Mat'] },
  { name: 'Whey Protein Isolate 2kg', description: 'Premium quality whey protein isolate with 25g protein per serving. Chocolate flavour. Zero added sugar.', price: 2999, originalPrice: 3999, category: 'Sports', brand: 'MuscleBlaze', stock: 80, featured: true, rating: 4.6, numReviews: 567, images: ['https://placehold.co/600x600/ff9800/white?text=Whey+Protein'] },
  { name: 'Maybelline Fit Me Foundation', description: 'Natural, buildable coverage that fits your skin tone and texture. Minimizes pores and blurs imperfections.', price: 399, originalPrice: 599, category: 'Beauty', brand: 'Maybelline', stock: 300, rating: 4.3, numReviews: 789, images: ['https://placehold.co/600x600/e91e63/white?text=Foundation'] },
  { name: 'Dyson V12 Detect Slim', description: 'Intelligent cord-free vacuum with laser dust detection. Automatically adapts suction to the task. 60 min run time.', price: 45900, originalPrice: 59900, category: 'Home & Garden', brand: 'Dyson', stock: 20, featured: true, rating: 4.8, numReviews: 123, images: ['https://placehold.co/600x600/3a0ca3/white?text=Dyson+V12'] },
];

const seed = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Product.deleteMany({});

    const users = await User.create(USERS);
    console.log(`✅ Created ${users.length} users`);

    const products = await Product.create(PRODUCTS);
    console.log(`✅ Created ${products.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\nLogin credentials:');
    console.log('  Admin: admin@shopzen.com / admin123');
    console.log('  User:  user@shopzen.com / user123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
