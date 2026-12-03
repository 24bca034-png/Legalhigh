const { z } = require('zod');

const createRefundSchema = z.object({
  orderId: z.number().int().positive(),
  amount: z.number().positive(),
  reason: z.string().min(3).max(500),
});

const updateRefundStatusSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'PROCESSED']),
  adminNotes: z.string().max(500).optional(),
});

module.exports = { createRefundSchema, updateRefundStatusSchema };
