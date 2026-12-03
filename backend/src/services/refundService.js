const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { toPaise, fromPaise } = require('../utils/money');

async function createRefundRequest(user, { orderId, amount, reason }) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { payment: true, refunds: true },
    });
    if (!order) throw new AppError('Order not found.', 404);
    if (user.role !== 'ADMIN' && order.userId !== user.id) {
      throw new AppError('Forbidden: cannot request refund for another user order.', 403);
    }
    if (order.status === 'CANCELLED' || order.status === 'PENDING') {
      throw new AppError(`Orders in ${order.status} status are not eligible for refund.`, 400);
    }

    const capturedPaise = order.payment ? toPaise(order.payment.amount) : toPaise(order.totalAmount);
    const activeRefundsPaise = order.refunds
      .filter((r) => ['REQUESTED', 'APPROVED', 'PROCESSED'].includes(r.status))
      .reduce((sum, r) => sum + toPaise(r.amount), 0);

    const remainingPaise = capturedPaise - activeRefundsPaise;
    const requestedPaise = toPaise(amount);

    if (requestedPaise > remainingPaise) {
      throw new AppError(
        `Refund amount (${fromPaise(requestedPaise)}) exceeds remaining refundable amount (${fromPaise(remainingPaise)}).`,
        400
      );
    }

    const refund = await tx.refund.create({
      data: {
        orderId,
        userId: order.userId,
        amount: fromPaise(requestedPaise),
        reason,
        status: 'REQUESTED',
      },
    });

    await tx.notification.create({
      data: {
        userId: order.userId,
        title: 'Refund Requested',
        message: `Refund request #${refund.id} for INR ${fromPaise(requestedPaise)} submitted.`,
      },
    });

    return refund;
  });
}

async function getRefunds(user) {
  const where = user.role === 'ADMIN' ? {} : { userId: user.id };
  return prisma.refund.findMany({
    where,
    include: {
      order: { select: { id: true, orderNumber: true, totalAmount: true, status: true } },
      user: { select: { id: true, fullName: true, email: true } },
    },
    orderBy: { id: 'desc' },
  });
}

async function getRefundById(id, user) {
  const refund = await prisma.refund.findUnique({
    where: { id },
    include: { order: true, user: { select: { id: true, fullName: true, email: true } } },
  });
  if (!refund) throw new AppError('Refund not found.', 404);
  if (user.role !== 'ADMIN' && refund.userId !== user.id) {
    throw new AppError('Forbidden.', 403);
  }
  return refund;
}

async function updateRefundStatus(id, { status, adminNotes }) {
  return prisma.$transaction(async (tx) => {
    const refund = await tx.refund.findUnique({ where: { id }, include: { order: true } });
    if (!refund) throw new AppError('Refund not found.', 404);

    if (refund.status === 'PROCESSED' || refund.status === 'REJECTED') {
      throw new AppError(`Refund is already ${refund.status} and cannot be changed.`, 400);
    }

    const updated = await tx.refund.update({
      where: { id },
      data: {
        status,
        adminNotes: adminNotes || null,
        processedAt: status === 'PROCESSED' ? new Date() : null,
      },
    });

    await tx.notification.create({
      data: {
        userId: refund.userId,
        title: `Refund ${status}`,
        message: `Your refund #${refund.id} for Order ${refund.order.orderNumber} has been ${status}.`,
      },
    });

    return updated;
  });
}

module.exports = {
  createRefundRequest,
  getRefunds,
  getRefundById,
  updateRefundStatus,
};
