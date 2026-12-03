const prisma = require('../config/prisma');

async function getDashboardStats() {
  const [totalCustomers, totalProducts, totalOrders, pendingOrders, refundRequests, revenueAgg] =
    await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.refund.count({ where: { status: 'REQUESTED' } }),
      prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
    ]);

  return {
    totalCustomers,
    totalProducts,
    totalOrders,
    pendingOrders,
    refundRequests,
    totalRevenue: Number(revenueAgg._sum.totalAmount || 0),
  };
}

async function getCustomers(search) {
  const where = { role: 'CUSTOMER' };
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { email: { contains: search } },
    ];
  }
  return prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { id: 'desc' },
  });
}

async function toggleCustomerStatus(userId, isActive) {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: { id: true, email: true, fullName: true, isActive: true },
  });
}

async function getReports() {
  const [salesByStatus, gstAgg, refundAgg] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.invoice.aggregate({
      _sum: {
        taxableAmount: true,
        cgstAmount: true,
        sgstAmount: true,
        igstAmount: true,
        totalTaxAmount: true,
        grandTotal: true,
      },
    }),
    prisma.refund.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { amount: true },
    }),
  ]);

  return {
    salesByStatus,
    gstSummary: gstAgg._sum,
    refundSummary: refundAgg,
  };
}

module.exports = {
  getDashboardStats,
  getCustomers,
  toggleCustomerStatus,
  getReports,
};
