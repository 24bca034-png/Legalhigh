const { z } = require('zod');

const addCartItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().max(1000),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive().max(1000),
});

module.exports = { addCartItemSchema, updateCartItemSchema };
