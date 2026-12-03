const asyncHandler = require('../utils/asyncHandler');
const refundService = require('../services/refundService');

const createRefund = asyncHandler(async (req, res) => {
  const data = await refundService.createRefundRequest(req.user, req.body);
  res.status(201).json({ success: true, data });
});

const getRefunds = asyncHandler(async (req, res) => {
  const data = await refundService.getRefunds(req.user);
  res.status(200).json({ success: true, count: data.length, data });
});

const getRefundById = asyncHandler(async (req, res) => {
  const data = await refundService.getRefundById(Number(req.params.id), req.user);
  res.status(200).json({ success: true, data });
});

const updateRefundStatus = asyncHandler(async (req, res) => {
  const data = await refundService.updateRefundStatus(Number(req.params.id), req.body);
  res.status(200).json({ success: true, data });
});

module.exports = { createRefund, getRefunds, getRefundById, updateRefundStatus };
