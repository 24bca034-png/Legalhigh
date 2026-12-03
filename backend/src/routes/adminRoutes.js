const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/notifications', adminController.getNotifications);
router.patch('/notifications/:id/read', adminController.markNotificationRead);

router.get('/dashboard', authorize('ADMIN'), adminController.getDashboard);
router.get('/customers', authorize('ADMIN'), adminController.getCustomers);
router.patch('/customers/:id/status', authorize('ADMIN'), adminController.toggleCustomerStatus);
router.get('/reports', authorize('ADMIN'), adminController.getReports);

module.exports = router;
