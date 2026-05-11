const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalCategories = await Category.countDocuments({ isActive: true });
    const totalSuppliers = await Supplier.countDocuments({ isActive: true });
    const totalTransactions = await Transaction.countDocuments();

    const products = await Product.find({ isActive: true });
    const lowStock = products.filter((p) => p.quantity > 0 && p.quantity <= p.minStockLevel).length;
    const outOfStock = products.filter((p) => p.quantity === 0).length;
    const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);

    const recentTransactions = await Transaction.find()
      .populate('product', 'name sku')
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const lowStockProducts = await Product.find({ isActive: true })
      .populate('category', 'name color')
      .sort({ quantity: 1 })
      .limit(5);

    res.json({
      totalProducts, totalCategories, totalSuppliers, totalTransactions,
      lowStock, outOfStock, totalValue,
      recentTransactions,
      lowStockProducts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
