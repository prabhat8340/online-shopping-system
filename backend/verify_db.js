const mongoose = require('mongoose');
const Order = require('./models/Order');

async function verify() {
    try {
        await mongoose.connect('mongodb://localhost:27017/online-shopping-system');
        const orders = await Order.find({ readableOrderId: { $exists: true } });
        console.log(`Found ${orders.length} orders with readableOrderId`);
        if (orders.length > 0) {
            console.log(`Latest Readable ID: ${orders[0].readableOrderId}`);
        } else {
            console.log('No orders with readableOrderId found yet. This is expected if no new orders have been placed since the code change.');
        }
        process.exit(0);
    } catch (err) {
        console.error('Verification failed:', err);
        process.exit(1);
    }
}

verify();
