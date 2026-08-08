const Product = require("../models/Product");

async function listProducts(_req, res) {
  try {
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching products", error: error.message });
  }
}

async function createProduct(req, res) {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json(product);
  } catch (error) {
    return res.status(400).json({ message: "Error creating product", error: error.message });
  }
}

module.exports = { listProducts, createProduct };
