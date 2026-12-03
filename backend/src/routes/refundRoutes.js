const express = require('express');
const refundController = require('../controllers/refundController');
const validate = require('../middleware/validateMiddleware');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { createRefundSchema, updateRefundStatusSchema } = require('../validators/refundValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(createRefundSchema), refundController.createRefund);
router.get('/', refundController.getRefunds);
router.get('/:id', refundController.getRefundById);
router.patch('/:id/status', authorize('ADMIN'), validate(updateRefundStatusSchema), refundController.updateRefundStatus);

module.exports = router;
