const { z } = require('zod');

const createOrderSchema = z.object({
  billingAddress: z.string().min(5).max(500),
  shippingAddress: z.string().min(5).max(500),
  placeOfSupplyStateCode: z.string().regex(/^[0-9]{2}$/),
  placeOfSupplyStateName: z.string().min(2).max(100),
  customerGstin: z.string().max(15).optional().nullable(),
  notes: z.string().max(1000).optional(),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
