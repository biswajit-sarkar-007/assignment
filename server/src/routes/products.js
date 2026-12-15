const express = require('express');
const { z } = require('zod');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { CATEGORIES } = require('../utils/gst');
const { MAX_MONEY_PAISE, MAX_MOVEMENT_QTY } = require('../utils/money');
const {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/products');
const { listMovements, createMovement } = require('../controllers/movements');

const router = express.Router();

const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(150, 'Product name max 150 chars'),
  sku: z.string().trim().min(1, 'SKU is required'),
  category: z.enum(CATEGORIES, { message: 'Invalid category' }),
  sellingPrice: z
    .number({ message: 'Selling price must be an integer in paise' })
    .int('Selling price must be an integer in paise')
    .min(0, 'Selling price cannot be negative')
    .max(MAX_MONEY_PAISE, 'Selling price exceeds maximum allowed'),
  lowStockThreshold: z
    .number({ message: 'Low stock threshold must be an integer' })
    .int('Low stock threshold must be an integer')
    .min(0, 'Low stock threshold cannot be negative')
    .optional(),
});

const updateProductSchema = createProductSchema.partial();

const createMovementSchema = z
  .object({
    type: z.enum(['in', 'sale', 'adjustment'], { message: 'Invalid movement type' }),
    quantity: z
      .number({ message: 'Quantity must be an integer' })
      .int('Quantity must be an integer')
      .refine((q) => q !== 0, 'Quantity cannot be zero')
      .refine((q) => Math.abs(q) <= MAX_MOVEMENT_QTY, `Quantity cannot exceed ${MAX_MOVEMENT_QTY}`),
    unitCost: z
      .number({ message: 'Unit cost must be an integer in paise' })
      .int('Unit cost must be an integer in paise')
      .min(0, 'Unit cost cannot be negative')
      .max(MAX_MONEY_PAISE, 'Unit cost exceeds maximum allowed')
      .optional(),
    note: z.string().trim().max(200, 'Note max 200 characters').optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.type === 'in' || data.type === 'sale') && data.quantity < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['quantity'],
        message: 'Quantity must be at least 1 for Stock in and Sale',
      });
    }
    if (data.type === 'in' && data.unitCost === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unitCost'],
        message: 'Unit cost is required for Stock in',
      });
    }
  });

router.use(authenticate);

router.get('/', listProducts);
router.post('/', validate(createProductSchema), createProduct);
router.get('/:id', getProduct);
router.put('/:id', validate(updateProductSchema), updateProduct);
router.delete('/:id', deleteProduct);
router.get('/:id/movements', listMovements);
router.post('/:id/movements', validate(createMovementSchema), createMovement);

module.exports = router;
