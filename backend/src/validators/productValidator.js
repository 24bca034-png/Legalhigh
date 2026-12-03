const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional().nullable(),
  category: z.string().min(2).max(100),
  hsnSacCode: z.string().min(4).max(20),
  price: z.coerce.number().positive(),
  gstRate: z.coerce.number().min(0).max(28).optional().default(18),
  stock: z.coerce.number().int().min(0).optional().default(100),
  isActive: z.coerce.boolean().optional().default(true),
});

const updateProductSchema = createProductSchema.partial();

module.exports = { createProductSchema, updateProductSchema };
