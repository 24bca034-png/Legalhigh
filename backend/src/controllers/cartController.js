const asyncHandler = require('../utils/asyncHandler');
const cartService = require('../services/cartService');

const getCart = asyncHandler(async (req, res) => {
  const data = await cartService.getCart(req.user.id);
  res.status(200).json({ success: true, data });
});

const addItem = asyncHandler(async (req, res) => {
  const data = await cartService.addItem(req.user.id, req.body);
  res.status(200).json({ success: true, data });
});

const updateItem = asyncHandler(async (req, res) => {
  const data = await cartService.updateItem(req.user.id, Number(req.params.id), req.body);
  res.status(200).json({ success: true, data });
});

const removeItem = asyncHandler(async (req, res) => {
  const data = await cartService.removeItem(req.user.id, Number(req.params.id));
  res.status(200).json({ success: true, data });
});

module.exports = { getCart, addItem, updateItem, removeItem };
