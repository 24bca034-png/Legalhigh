const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

async function getAllProducts({ search, category, includeInactive } = {}) {
  const where = {};
  if (!includeInactive) where.isActive = true;
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { category: { contains: search } },
    ];
  }
  return prisma.product.findMany({ where, orderBy: { id: 'asc' } });
}

async function getProductById(id) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Product not found.', 404);
  return product;
}

async function createProduct(data) {
  return prisma.product.create({ data });
}

async function updateProduct(id, data) {
  await getProductById(id);
  return prisma.product.update({ where: { id }, data });
}

async function deleteProduct(id) {
  await getProductById(id);
  const usedCount = await prisma.orderItem.count({ where: { productId: id } });
  if (usedCount > 0) {
    return prisma.product.update({ where: { id }, data: { isActive: false } });
  }
  return prisma.product.delete({ where: { id } });
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
