const express = require("express");
const { listProducts, createProduct } = require("../controllers/products");

const router = express.Router();

router.get("/", listProducts);
router.post("/", createProduct);

module.exports = router;
