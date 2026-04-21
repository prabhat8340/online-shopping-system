const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order & Checkout
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const { orderItems, deliveryAddress, paymentMethod, paymentSimulateSuccess, discountApplied } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Generate readable Order ID: ORD-[Year]-[Random String]
    const year = new Date().getFullYear();
    const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    const readableOrderId = `ORD-${year}-${randomStr}`;

    // Calculate total price accurately
    const itemsWithPrice = await Promise.all(orderItems.map(async (item) => {
        const product = await Product.findById(item.product || item.id);
        if (!product) {
            throw new Error(`Product ${item.id} not found`);
        }
        if (product.stockQuantity < item.quantity) {
            throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`);
        }
        return {
            name: product.name,
            quantity: item.quantity,
            image: item.image,
            price: item.price,
            product: product._id,
        };
    }));

    const totalPrice = itemsWithPrice.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const finalPrice = totalPrice - (discountApplied || 0);

    const paymentStatus = paymentSimulateSuccess ? 'Successful' : 'Failed';

    const order = new Order({
      readableOrderId,
      orderItems: itemsWithPrice,
      user: req.user._id,
      deliveryAddress,
      paymentMethod,
      totalPrice: finalPrice,
      discountApplied: discountApplied || 0,
      paymentStatus,
      orderStatus: paymentSimulateSuccess ? 'Ordered' : 'Cancelled'
    });

    const createdOrder = await order.save();

    // If payment is successful, deduct stock
    if (paymentSimulateSuccess) {
        for (const item of itemsWithPrice) {
            const product = await Product.findById(item.product);
            product.stockQuantity -= item.quantity;
            await product.save();
        }
    }

    res.status(201).json(createdOrder);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel an order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
         return res.status(401).json({ message: 'Not authorized to cancel this order' });
    }

    if (order.orderStatus !== 'Ordered') {
        return res.status(400).json({ message: `Cannot cancel order in ${order.orderStatus} status` });
    }

    order.orderStatus = 'Cancelled';
    
    // If payment was successful, set refund status to Pending
    if (order.paymentStatus === 'Successful') {
        order.refundStatus = 'Pending';
        
        // Restore stock
        for (const item of order.orderItems) {
            const product = await Product.findById(item.product);
            if (product) {
                product.stockQuantity += item.quantity;
                await product.save();
            }
        }
    }

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    const { status, deliveryAgent } = req.body;

    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = status;

    if (status === 'Delivered') {
        order.deliveredAt = Date.now();
    }
    
    if (deliveryAgent) {
        order.deliveryAgent = deliveryAgent;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin report)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    let query = {};

    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            query.createdAt.$lte = end;
        }
    }

    if (status) {
        query.orderStatus = status;
    }

    const orders = await Order.find(query).populate('user', 'id name email phone address').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
    addOrderItems,
    getMyOrders,
    cancelOrder,
    updateOrderStatus,
    getOrders
};
