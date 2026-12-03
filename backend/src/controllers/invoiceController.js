const asyncHandler = require('../utils/asyncHandler');
const invoiceService = require('../services/invoiceService');

const getInvoices = asyncHandler(async (req, res) => {
  const data = await invoiceService.getInvoices(req.user);
  res.status(200).json({ success: true, count: data.length, data });
});

const getInvoiceById = asyncHandler(async (req, res) => {
  const data = await invoiceService.getInvoiceById(Number(req.params.id), req.user);
  res.status(200).json({ success: true, data });
});

const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await invoiceService.getInvoiceById(Number(req.params.id), req.user);
  invoiceService.buildInvoicePdfStream(invoice, res);
});

module.exports = { getInvoices, getInvoiceById, downloadInvoicePdf };
