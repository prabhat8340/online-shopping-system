const ReturnRequest = require('../models/ReturnRequest');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Customer creates a return request
// @route   POST /api/returns
// @access  Private
const createReturnRequest = async (req, res) => {
  try {
    const { orderId, productId, reason } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Must be delivered to be returned
    if (order.orderStatus !== 'Delivered') {
      return res.status(400).json({ message: 'Only delivered orders can be returned' });
    }

    // 7-day return window check
    if (order.deliveredAt) {
        const deliveredDate = new Date(order.deliveredAt);
        const currentDate = new Date();
        const diffTime = Math.abs(currentDate - deliveredDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays > 7) {
            return res.status(400).json({ message: 'Return window (7 days) has expired' });
        }
    }

    // Verify product is in the order
    const itemInOrder = order.orderItems.find(item => (item.product ? item.product.toString() : null) === productId);
    if (!itemInOrder) {
      return res.status(400).json({ message: 'Product not in this order' });
    }

    // Check if return request already exists
    const existingReq = await ReturnRequest.findOne({ order: orderId, product: productId });
    if (existingReq) {
      return res.status(400).json({ message: 'Return request already exists for this item' });
    }

    const returnRequest = new ReturnRequest({
      order: orderId,
      user: req.user._id,
      product: productId,
      reason
    });

    const savedRequest = await returnRequest.save();
    res.status(201).json(savedRequest);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's return requests
// @route   GET /api/returns/myreturns
// @access  Private
const getMyReturns = async (req, res) => {
  try {
    const returns = await ReturnRequest.find({ user: req.user._id }).populate('product', 'name images');
    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all return requests (Admin)
// @route   GET /api/returns
// @access  Private/Admin
const getAllReturns = async (req, res) => {
  try {
    const returns = await ReturnRequest.find({}).populate('user', 'name email').populate('product', 'name');
    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Process a return request (Approve/Reject)
// @route   PUT /api/returns/:id
// @access  Private/Admin
const processReturn = async (req, res) => {
  try {
    const { status, adminComment } = req.body;
    const returnReq = await ReturnRequest.findById(req.params.id);

    if (!returnReq) {
      return res.status(404).json({ message: 'Return request not found' });
    }

    if (returnReq.status !== 'Pending') {
        return res.status(400).json({ message: 'Request has already been processed' });
    }

    returnReq.status = status;
    returnReq.adminComment = adminComment;

    await returnReq.save();

    // If approved, restore stock and update order refund status
    if (status === 'Approved') {
        const order = await Order.findById(returnReq.order);
        if (order) {
            order.refundStatus = 'Pending'; // Mark that a refund is needed
            
            const item = order.orderItems.find(i => (i.product ? i.product.toString() : null) === returnReq.product.toString());
            
            if (item) {
                const product = await Product.findById(returnReq.product);
                if (product) {
                    product.stockQuantity += item.quantity;
                    await product.save();
                }
            }
            await order.save();
        }
    }

    res.json(returnReq);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createReturnRequest,
  getMyReturns,
  getAllReturns,
  processReturn
};
