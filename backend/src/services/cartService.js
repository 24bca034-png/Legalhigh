const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { toPaise, fromPaise, calculatePercentagePaise } = require('../utils/money');

function formatCart(cart) {
  if (!cart) return { items: [], subtotal: 0, estimatedGst: 0, grandTotal: 0 };

  let subtotalPaise = 0;
  let gstPaise = 0;

  const items = cart.items.map((item) => {
    const unitPaise = toPaise(item.product.price);
    const linePaise = unitPaise * item.quantity;
    const itemGstPaise = calculatePercentagePaise(linePaise, item.product.gstRate);
    subtotalPaise += linePaise;
    gstPaise += itemGstPaise;

    return {
      id: item.id,
      productId: item.productId,
      productName: item.product.name,
      category: item.product.category,
      hsnSacCode: item.product.hsnSacCode,
      imageUrl: item.product.imageUrl,
      gstRate: Number(item.product.gstRate),
      unitPrice: fromPaise(unitPaise),
      quantity: item.quantity,
      lineTotal: fromPaise(linePaise),
    };
  });

  return {
    id: cart.id,
    items,
    subtotal: fromPaise(subtotalPaise),
    estimatedGst: fromPaise(gstPaise),
    grandTotal: fromPaise(subtotalPaise + gstPaise),
  };
}

async function getCart(userId) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true }, orderBy: { id: 'asc' } } },
  });
  return formatCart(cart);
}

async function addItem(userId, { productId, quantity }) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new AppError('Product not found or unavailable.', 404);
  }
  if (product.stock < quantity) {
    throw new AppError(`Insufficient stock. Available: ${product.stock}`, 400);
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  const newQty = existing ? existing.quantity + quantity : quantity;
  if (product.stock < newQty) {
    throw new AppError(`Insufficient stock for total quantity (${newQty}).`, 400);
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: newQty },
    create: { cartId: cart.id, productId, quantity },
  });

  return getCart(userId);
}

async function updateItem(userId, itemId, { quantity }) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: true },
  });
  if (!item) throw new AppError('Cart item not found.', 404);
  if (item.product.stock < quantity) {
    throw new AppError(`Insufficient stock. Available: ${item.product.stock}`, 400);
  }

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  return getCart(userId);
}

async function removeItem(userId, itemId) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id } });
  if (!item) throw new AppError('Cart item not found.', 404);

  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCart(userId);
}

module.exports = { getCart, addItem, updateItem, removeItem };
