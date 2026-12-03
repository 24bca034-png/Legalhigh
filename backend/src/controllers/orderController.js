const asyncHandler = require('../utils/asyncHandler');
const orderService = require('../services/orderService');

const createOrder = asyncHandler(async (req, res) => {
  const data = await orderService.createOrderFromCart(req.user, req.body);
  res.status(201).json({ success: true, data });
});

const getOrders = asyncHandler(async (req, res) => {
  const data = await orderService.getOrders(req.user, { status: req.query.status });
  res.status(200).json({ success: true, count: data.length, data });
});

const getOrderById = asyncHandler(async (req, res) => {
  const data = await orderService.getOrderById(Number(req.params.id), req.user);
  res.status(200).json({ success: true, data });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const data = await orderService.updateOrderStatus(Number(req.params.id), req.body.status, req.user);
  res.status(200).json({ success: true, data });
});

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
