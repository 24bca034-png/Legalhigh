const PDFDocument = require('pdfkit');
const prisma = require('../config/prisma');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { toPaise, fromPaise, calculatePercentagePaise } = require('../utils/money');

function getFinancialYear(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  if (month >= 4) {
    return `${year}-${String((year + 1) % 100).padStart(2, '0')}`;
  }
  return `${year - 1}-${String(year % 100).padStart(2, '0')}`;
}

function calculateGstForItems(items, sellerStateCode, customerStateCode) {
  const isIntraState = sellerStateCode === customerStateCode;
  let taxablePaise = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  const computedItems = items.map((item) => {
    const linePaise = toPaise(item.lineTotal);
    const rate = Number(item.gstRate);
    taxablePaise += linePaise;

    let itemCgst = 0;
    let itemSgst = 0;
    let itemIgst = 0;

    if (isIntraState) {
      itemCgst = calculatePercentagePaise(linePaise, rate / 2);
      itemSgst = calculatePercentagePaise(linePaise, rate / 2);
      cgstPaise += itemCgst;
      sgstPaise += itemSgst;
    } else {
      itemIgst = calculatePercentagePaise(linePaise, rate);
      igstPaise += itemIgst;
    }

    return {
      productId: item.productId,
      description: item.productName,
      hsnSacCode: item.hsnSacCode,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      taxableAmt: fromPaise(linePaise),
      gstRate: rate,
      cgstAmt: fromPaise(itemCgst),
      sgstAmt: fromPaise(itemSgst),
      igstAmt: fromPaise(itemIgst),
      lineTotal: fromPaise(linePaise + itemCgst + itemSgst + itemIgst),
    };
  });

  const totalTaxPaise = cgstPaise + sgstPaise + igstPaise;
  return {
    isIntraState,
    taxableAmount: fromPaise(taxablePaise),
    cgstAmount: fromPaise(cgstPaise),
    sgstAmount: fromPaise(sgstPaise),
    igstAmount: fromPaise(igstPaise),
    totalTaxAmount: fromPaise(totalTaxPaise),
    grandTotal: fromPaise(taxablePaise + totalTaxPaise),
    items: computedItems,
  };
}

async function generateInvoiceForOrderTx(tx, orderId) {
  const existing = await tx.invoice.findUnique({
    where: { orderId },
    include: { items: true },
  });
  if (existing) return existing;

  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true, user: true },
  });
  if (!order) throw new AppError('Order not found.', 404);

  const now = new Date();
  const financialYear = getFinancialYear(now);

  await tx.invoiceSequence.upsert({
    where: { financialYear },
    update: { lastNumber: { increment: 1 } },
    create: { financialYear, lastNumber: 1 },
  });

  const seq = await tx.invoiceSequence.findUnique({ where: { financialYear } });
  const invoiceNumber = `${env.invoicePrefix}/${financialYear}/${String(seq.lastNumber).padStart(6, '0')}`;

  const gst = calculateGstForItems(order.items, env.seller.stateCode, order.placeOfSupplyStateCode);

  const invoice = await tx.invoice.create({
    data: {
      invoiceNumber,
      financialYear,
      sequenceNumber: seq.lastNumber,
      orderId: order.id,
      invoiceDate: now,
      sellerName: env.seller.name,
      sellerGstin: env.seller.gstin,
      sellerStateCode: env.seller.stateCode,
      sellerStateName: env.seller.stateName,
      sellerAddress: env.seller.address,
      customerName: order.user.fullName,
      customerGstin: order.customerGstin,
      customerStateCode: order.placeOfSupplyStateCode,
      customerStateName: order.placeOfSupplyStateName,
      customerAddress: order.billingAddress,
      taxableAmount: gst.taxableAmount,
      cgstAmount: gst.cgstAmount,
      sgstAmount: gst.sgstAmount,
      igstAmount: gst.igstAmount,
      totalTaxAmount: gst.totalTaxAmount,
      grandTotal: gst.grandTotal,
      items: { create: gst.items },
    },
    include: { items: true },
  });

  await tx.notification.create({
    data: {
      userId: order.userId,
      title: 'GST Invoice Generated',
      message: `Invoice ${invoiceNumber} has been generated for Order ${order.orderNumber}.`,
    },
  });

  return invoice;
}

async function getInvoices(user) {
  const where = user.role === 'ADMIN' ? {} : { order: { userId: user.id } };
  return prisma.invoice.findMany({
    where,
    include: {
      order: { select: { id: true, orderNumber: true, status: true, userId: true } },
      items: true,
    },
    orderBy: { id: 'desc' },
  });
}

async function getInvoiceById(id, user) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      order: { select: { id: true, orderNumber: true, status: true, userId: true } },
      items: true,
    },
  });
  if (!invoice) throw new AppError('Invoice not found.', 404);
  if (user.role !== 'ADMIN' && invoice.order.userId !== user.id) {
    throw new AppError('Forbidden: cannot access another customer invoice.', 403);
  }
  return invoice;
}

function buildInvoicePdfStream(invoice, res) {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber.replace(/\//g, '_')}.pdf"`);
  doc.pipe(res);

  doc.fontSize(20).fillColor('#1e3a8a').text(invoice.sellerName, { align: 'left' });
  doc.fontSize(10).fillColor('#334155').text(`GSTIN: ${invoice.sellerGstin} | State: ${invoice.sellerStateName} (${invoice.sellerStateCode})`);
  doc.text(invoice.sellerAddress);
  doc.moveDown();

  doc.fontSize(14).fillColor('#0f172a').text(`TAX INVOICE: ${invoice.invoiceNumber}`);
  doc.fontSize(10).text(`Date: ${new Date(invoice.invoiceDate).toISOString().slice(0, 10)}`);
  doc.text(`Order #: ${invoice.order.orderNumber}`);
  doc.moveDown();

  doc.fontSize(11).text(`Billed To: ${invoice.customerName}`);
  doc.fontSize(10).text(`Address: ${invoice.customerAddress}`);
  doc.text(`Place of Supply: ${invoice.customerStateName} (${invoice.customerStateCode})`);
  if (invoice.customerGstin) doc.text(`Customer GSTIN: ${invoice.customerGstin}`);
  doc.moveDown();

  doc.fontSize(11).text('Line Items:', { underline: true });
  doc.moveDown(0.5);
  invoice.items.forEach((item, idx) => {
    doc.fontSize(10).text(
      `${idx + 1}. ${item.description} (HSN/SAC: ${item.hsnSacCode}) | Qty: ${item.quantity} x INR ${Number(item.unitPrice).toFixed(2)} | Taxable: INR ${Number(item.taxableAmt).toFixed(2)} | Total: INR ${Number(item.lineTotal).toFixed(2)}`
    );
  });

  doc.moveDown();
  doc.fontSize(10).text(`Taxable Amount: INR ${Number(invoice.taxableAmount).toFixed(2)}`);
  doc.text(`CGST: INR ${Number(invoice.cgstAmount).toFixed(2)}`);
  doc.text(`SGST: INR ${Number(invoice.sgstAmount).toFixed(2)}`);
  doc.text(`IGST: INR ${Number(invoice.igstAmount).toFixed(2)}`);
  doc.fontSize(12).fillColor('#1e3a8a').text(`Grand Total: INR ${Number(invoice.grandTotal).toFixed(2)}`);

  doc.end();
}

module.exports = {
  getFinancialYear,
  calculateGstForItems,
  generateInvoiceForOrderTx,
  getInvoices,
  getInvoiceById,
  buildInvoicePdfStream,
};
