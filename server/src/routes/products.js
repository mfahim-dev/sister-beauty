const express = require("express");
const { listProducts, createProduct } = require("../controllers/products");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", listProducts);
router.post("/", auth, createProduct);

module.exports = router;
