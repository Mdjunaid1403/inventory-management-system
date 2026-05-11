const express = require('express');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET all products
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, supplier, stockStatus, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };

    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (supplier) query.supplier = supplier;

    let products = await Product.find(query)
      .populate('category', 'name color')
      .populate('supplier', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    if (stockStatus) {
      products = products.filter((p) => p.stockStatus === stockStatus);
    }

    const total = await Product.countDocuments(query);
    res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product
router.get('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name color')
      .populate('supplier', 'name email phone');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create product
router.post('/', protect, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    const populated = await product.populate('category', 'name color');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update product
router.put('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('category', 'name color')
      .populate('supplier', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE product (soft delete)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update stock
router.patch('/:id/stock', protect, async (req, res) => {
  try {
    const { quantity, type, reason } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const Transaction = require('../models/Transaction');
    const previousQuantity = product.quantity;
    let newQuantity;

    if (type === 'stock_in') newQuantity = previousQuantity + quantity;
    else if (type === 'stock_out') newQuantity = Math.max(0, previousQuantity - quantity);
    else newQuantity = quantity;

    product.quantity = newQuantity;
    await product.save();

    await Transaction.create({
      product: product._id, type, quantity,
      previousQuantity, newQuantity, reason, performedBy: req.user._id,
    });

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
