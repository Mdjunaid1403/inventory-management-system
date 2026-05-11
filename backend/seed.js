const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Category = require('./models/Category');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany();
  await Category.deleteMany();
  await Supplier.deleteMany();
  await Product.deleteMany();

  // Create admin user
  const admin = await User.create({ name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin' });
  console.log('✅ Admin user created: admin@demo.com / admin123');

  // Create categories
  const cats = await Category.insertMany([
    { name: 'Electronics', description: 'Electronic devices and components', color: '#6366f1' },
    { name: 'Clothing', description: 'Apparel and accessories', color: '#ec4899' },
    { name: 'Food & Beverages', description: 'Consumable products', color: '#22c55e' },
    { name: 'Furniture', description: 'Home and office furniture', color: '#f59e0b' },
    { name: 'Stationery', description: 'Office and school supplies', color: '#3b82f6' },
  ]);
  console.log('✅ Categories created');

  // Create suppliers
  const sups = await Supplier.insertMany([
    { name: 'Rajesh Kumar', email: 'rajesh@techsupply.in', phone: '9876543210', company: 'TechSupply India', address: 'Bangalore, Karnataka' },
    { name: 'Priya Sharma', email: 'priya@fashionhub.in', phone: '9765432109', company: 'Fashion Hub', address: 'Mumbai, Maharashtra' },
    { name: 'Amit Patel', email: 'amit@freshgoods.in', phone: '9654321098', company: 'Fresh Goods Co', address: 'Ahmedabad, Gujarat' },
  ]);
  console.log('✅ Suppliers created');

  // Create products
  await Product.insertMany([
    { name: 'Laptop Pro 15"', sku: 'LAP-001', description: 'High-performance laptop', category: cats[0]._id, supplier: sups[0]._id, price: 85000, costPrice: 70000, quantity: 25, minStockLevel: 5, unit: 'pcs', location: 'Shelf A-1' },
    { name: 'Wireless Mouse', sku: 'MOU-001', description: 'Ergonomic wireless mouse', category: cats[0]._id, supplier: sups[0]._id, price: 1500, costPrice: 900, quantity: 8, minStockLevel: 10, unit: 'pcs', location: 'Shelf A-2' },
    { name: 'USB-C Hub', sku: 'USB-001', description: '7-in-1 USB-C hub', category: cats[0]._id, supplier: sups[0]._id, price: 3500, costPrice: 2200, quantity: 0, minStockLevel: 5, unit: 'pcs', location: 'Shelf A-3' },
    { name: 'Men\'s T-Shirt (M)', sku: 'TSH-001', description: 'Cotton round neck', category: cats[1]._id, supplier: sups[1]._id, price: 599, costPrice: 280, quantity: 120, minStockLevel: 20, unit: 'pcs', location: 'Rack B-1' },
    { name: 'Women\'s Jeans (32)', sku: 'JNS-001', description: 'Slim fit denim jeans', category: cats[1]._id, supplier: sups[1]._id, price: 1299, costPrice: 650, quantity: 3, minStockLevel: 15, unit: 'pcs', location: 'Rack B-2' },
    { name: 'Basmati Rice 5kg', sku: 'RIC-001', description: 'Premium basmati rice', category: cats[2]._id, supplier: sups[2]._id, price: 450, costPrice: 310, quantity: 200, minStockLevel: 50, unit: 'bags', location: 'Store C-1' },
    { name: 'Green Tea (50 bags)', sku: 'TEA-001', description: 'Organic green tea', category: cats[2]._id, supplier: sups[2]._id, price: 250, costPrice: 140, quantity: 60, minStockLevel: 20, unit: 'boxes', location: 'Store C-2' },
    { name: 'Office Chair', sku: 'CHR-001', description: 'Ergonomic mesh chair', category: cats[3]._id, price: 12000, costPrice: 8500, quantity: 12, minStockLevel: 3, unit: 'pcs', location: 'Floor D-1' },
    { name: 'A4 Paper Ream', sku: 'PAP-001', description: '500 sheets A4 paper', category: cats[4]._id, price: 350, costPrice: 220, quantity: 7, minStockLevel: 10, unit: 'reams', location: 'Shelf E-1' },
    { name: 'Blue Ballpoint Pen (12)', sku: 'PEN-001', description: 'Pack of 12 pens', category: cats[4]._id, price: 120, costPrice: 70, quantity: 45, minStockLevel: 15, unit: 'packs', location: 'Shelf E-2' },
  ]);
  console.log('✅ Products created');

  console.log('\n🎉 Seed complete! Login with: admin@demo.com / admin123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
