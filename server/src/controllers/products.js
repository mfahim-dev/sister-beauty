function listProducts(req, res) {
  res.json({ message: "Products controller scaffold." });
}

function createProduct(req, res) {
  res
    .status(501)
    .json({ message: "Create product logic is not implemented yet." });
}

module.exports = { listProducts, createProduct };
