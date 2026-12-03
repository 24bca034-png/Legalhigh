const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/productService');

const getProducts = asyncHandler(async (req, res) => {
  const data = await productService.getAllProducts({
    search: req.query.search,
    category: req.query.category,
    includeInactive: req.query.includeInactive === 'true',
  });
  res.status(200).json({ success: true, count: data.length, data });
});

const getProductById = asyncHandler(async (req, res) => {
  const data = await productService.getProductById(Number(req.params.id));
  res.status(200).json({ success: true, data });
});

const createProduct = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) {
    payload.imageUrl = `/uploads/${req.file.filename}`;
  }
  const data = await productService.createProduct(payload);
  res.status(201).json({ success: true, data });
});

const updateProduct = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) {
    payload.imageUrl = `/uploads/${req.file.filename}`;
  }
  const data = await productService.updateProduct(Number(req.params.id), payload);
  res.status(200).json({ success: true, data });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(Number(req.params.id));
  res.status(200).json({ success: true, message: 'Product deleted.' });
});

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
