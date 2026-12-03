const prisma = require('../config/prisma');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { toPaise, fromPaise } = require('../utils/money');
const { calculateGstForItems, generateInvoiceForOrderTx } = require('./invoiceService');

const ALLOWED_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

function generateOrderNumber() {
  return `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function createOrderFromCart(user, data) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: user.id },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty.', 400);
    }

    let subtotalPaise = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new AppError(`Product "${item.product.name}" is unavailable.`, 400);
      }
      if (item.product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for "${item.product.name}".`, 400);
      }

      const unitPaise = toPaise(item.product.price);
      const linePaise = unitPaise * item.quantity;
      subtotalPaise += linePaise;

      orderItemsData.push({
        productId: item.productId,
        productName: item.product.name,
        hsnSacCode: item.product.hsnSacCode,
        gstRate: item.product.gstRate,
        unitPrice: fromPaise(unitPaise),
        quantity: item.quantity,
        lineTotal: fromPaise(linePaise),
      });

      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    const gst = calculateGstForItems(
      orderItemsData,
      env.seller.stateCode,
      data.placeOfSupplyStateCode
    );

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: user.id,
        status: 'PENDING',
        subtotal: fromPaise(subtotalPaise),
        taxAmount: gst.totalTaxAmount,
        totalAmount: gst.grandTotal,
        billingAddress: data.billingAddress,
        shippingAddress: data.shippingAddress,
        placeOfSupplyStateCode: data.placeOfSupplyStateCode,
        placeOfSupplyStateName: data.placeOfSupplyStateName,
        customerGstin: data.customerGstin || null,
        notes: data.notes || null,
        items: { create: orderItemsData },
        payment: {
          create: {
            amount: gst.grandTotal,
            method: 'CORPORATE_TRANSFER',
            status: 'CAPTURED',
            transactionRef: `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
          },
        },
      },
      include: { items: true, payment: true },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    await tx.notification.create({
      data: {
        userId: user.id,
        title: 'Order Placed',
        message: `Order ${order.orderNumber} has been placed and is PENDING confirmation.`,
      },
    });

    return order;
  });
}

async function getOrders(user, { status } = {}) {
  const where = user.role === 'ADMIN' ? {} : { userId: user.id };
  if (status) where.status = status;
  return prisma.order.findMany({
    where,
    include: {
      items: true,
      user: { select: { id: true, fullName: true, email: true } },
      invoice: { select: { id: true, invoiceNumber: true, grandTotal: true } },
    },
    orderBy: { id: 'desc' },
  });
}

async function getOrderById(id, user) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payment: true,
      invoice: true,
      refunds: true,
      user: { select: { id: true, fullName: true, email: true } },
    },
  });
  if (!order) throw new AppError('Order not found.', 404);
  if (user.role !== 'ADMIN' && order.userId !== user.id) {
    throw new AppError('Forbidden: cannot access another customer order.', 403);
  }
  return order;
}

async function updateOrderStatus(id, newStatus, user) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new AppError('Order not found.', 404);

    if (user.role !== 'ADMIN') {
      if (newStatus !== 'CANCELLED' || order.userId !== user.id) {
        throw new AppError('Forbidden: only admins can update order status.', 403);
      }
    }

    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(`Invalid status transition from ${order.status} to ${newStatus}.`, 400);
    }

    if (newStatus === 'CANCELLED') {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    const updated = await tx.order.update({
      where: { id },
      data: { status: newStatus },
      include: { items: true },
    });

    let invoice = null;
    if (newStatus === 'CONFIRMED') {
      invoice = await generateInvoiceForOrderTx(tx, id);
    }

    await tx.notification.create({
      data: {
        userId: order.userId,
        title: 'Order Status Updated',
        message: `Order ${order.orderNumber} is now ${newStatus}.`,
      },
    });

    return { ...updated, invoice };
  });
}

module.exports = {
  createOrderFromCart,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
