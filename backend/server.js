const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const returnRoutes = require('./routes/returnRoutes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/returns', returnRoutes);

// Create an initial admin user just for setup purposes (if none exists)
const setupInitialAdmin = async () => {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    try {
        const adminExists = await User.findOne({ role: 'admin' });
        if (!adminExists) {
            console.log('Creating initial admin...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);
            await User.create({
                name: 'System Admin',
                email: 'admin@lumina.com',
                password: 'password', // The pre-save hook handles hashing
                role: 'admin'
            });
            console.log('Admin created: admin@lumina.com / password');
        }
    } catch (e) {
        console.error('Error creating admin: ', e);
    }
}

app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await setupInitialAdmin();
});
