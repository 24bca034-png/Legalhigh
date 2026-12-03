const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z
    .string()
    .min(2, 'Full name is required')
    .max(150)
    .regex(/^[A-Za-z\s]+$/, 'Full name must contain only alphabets and spaces'),
  phone: z
    .string()
    .regex(/^[0-9]{10}$/, 'Phone number must be exactly 10 digits')
    .optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(150).optional(),
  phone: z.string().min(7).max(20).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

const addressSchema = z.object({
  label: z.string().min(1).max(50).optional().default('Primary'),
  addressLine: z.string().min(5).max(500),
  city: z.string().min(2).max(100),
  stateCode: z.string().regex(/^[0-9]{2}$/, '2-digit state code required'),
  stateName: z.string().min(2).max(100),
  postalCode: z.string().min(4).max(20),
  gstin: z.string().max(15).optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
};
