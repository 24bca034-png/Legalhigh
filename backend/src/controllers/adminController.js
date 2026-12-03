const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/adminService');
const prisma = require('../config/prisma');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await adminService.getDashboardStats();
  res.status(200).json({ success: true, data });
});

const getCustomers = asyncHandler(async (req, res) => {
  const data = await adminService.getCustomers(req.query.search);
  res.status(200).json({ success: true, count: data.length, data });
});

const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const data = await adminService.toggleCustomerStatus(Number(req.params.id), Boolean(req.body.isActive));
  res.status(200).json({ success: true, data });
});

const getReports = asyncHandler(async (req, res) => {
  const data = await adminService.getReports();
  res.status(200).json({ success: true, data });
});

const getNotifications = asyncHandler(async (req, res) => {
  const data = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  res.status(200).json({ success: true, data });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { id: Number(req.params.id), userId: req.user.id },
    data: { isRead: true },
  });
  res.status(200).json({ success: true });
});

module.exports = {
  getDashboard,
  getCustomers,
  toggleCustomerStatus,
  getReports,
  getNotifications,
  markNotificationRead,
};
