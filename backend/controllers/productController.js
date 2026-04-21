const Product = require('../models/Product');
const PriceMaster = require('../models/PriceMaster');

// @desc    Fetch all products with pricing
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          name: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const category = req.query.category 
      ? { category: req.query.category } 
      : {};

    const products = await Product.find({ ...keyword, ...category });
    // Fetch pricing for each product
    const productsWithPrice = await Promise.all(products.map(async (product) => {
      const pricing = await PriceMaster.findOne({ product: product._id }).populate('vendor', 'name vendorCompanyName');
      return {
        ...product._doc,
        pricing: pricing ? pricing : null
      };
    }));
    
    res.json(productsWithPrice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product with pricing
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    const pricing = await PriceMaster.findOne({ product: product._id }).populate('vendor', 'name vendorCompanyName');
    
    res.json({
        ...product._doc,
        pricing: pricing ? pricing : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const { 
      productNumber, name, category, description, 
      images, features, constraints, stockQuantity,
      baseCost, discountPercentage, vendorId
    } = req.body;

    const productExists = await Product.findOne({ productNumber });
    if (productExists) {
        return res.status(400).json({ message: 'Product number already exists' });
    }

    const product = new Product({
      productNumber,
      name,
      category,
      description,
      images,
      features,
      constraints,
      stockQuantity
    });

    const createdProduct = await product.save();

    // Create Price Master record if baseline cost is provided
    if (baseCost !== undefined) {
        const vendorToUse = vendorId || req.user._id;
        const priceRecord = new PriceMaster({
            product: createdProduct._id,
            vendor: vendorToUse,
            baseCost,
            discountPercentage: discountPercentage || 0
        });
        await priceRecord.save();
    }

    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const { 
      name, category, description, images, features, constraints, stockQuantity,
      baseCost, discountPercentage, vendorId
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.name = name || product.name;
    product.category = category || product.category;
    product.description = description || product.description;
    product.images = images || product.images;
    product.features = features || product.features;
    product.constraints = constraints || product.constraints;
    if (stockQuantity !== undefined) {
        product.stockQuantity = stockQuantity;
    }

    const updatedProduct = await product.save();

    // Update Pricing if provided
    if (vendorId && baseCost !== undefined) {
        let priceRecord = await PriceMaster.findOne({ product: updatedProduct._id, vendor: vendorId });
        
        if (priceRecord) {
            priceRecord.baseCost = baseCost;
            priceRecord.discountPercentage = discountPercentage !== undefined ? discountPercentage : priceRecord.discountPercentage;
            await priceRecord.save();
        } else {
            priceRecord = new PriceMaster({
                product: updatedProduct._id,
                vendor: vendorId,
                baseCost,
                discountPercentage: discountPercentage || 0
            });
            await priceRecord.save();
        }
    }

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Optional: check for pending orders here before deleting (from Module 9 reqs)

    await Product.deleteOne({ _id: product._id });
    await PriceMaster.deleteMany({ product: product._id }); // cleanup pricing

    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
