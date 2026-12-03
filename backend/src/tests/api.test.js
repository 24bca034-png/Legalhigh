const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const prisma = require('../config/prisma');

describe('Legalhigh Full-Stack Backend API', () => {
  let adminToken;
  let customerToken;
  let productId;
  let cartItemId;
  let orderId;
  let invoiceId;
  let refundId;

  const adminEmail = `fs_admin_${Date.now()}@legalhigh.in`;
  const customerEmail = `fs_cust_${Date.now()}@legalhigh.in`;

  beforeAll(async () => {
    const adminHash = await bcrypt.hash('Admin@1234', 10);
    await prisma.user.create({
      data: { email: adminEmail, passwordHash: adminHash, fullName: 'FS Admin', role: 'ADMIN' },
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: 'Admin@1234',
    });
    adminToken = adminLogin.body.data.token;
  });

  afterAll(async () => {
    if (refundId) await prisma.refund.deleteMany({ where: { id: refundId } });
    if (invoiceId) await prisma.invoice.deleteMany({ where: { id: invoiceId } });
    if (orderId) await prisma.order.deleteMany({ where: { id: orderId } });
    if (productId) await prisma.product.deleteMany({ where: { id: productId } });
    await prisma.user.deleteMany({ where: { email: { in: [adminEmail, customerEmail] } } });
    await prisma.$disconnect();
  });

  it('registers a customer and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: customerEmail,
      password: 'Password@123',
      fullName: 'FS Customer',
      phone: '9820011223',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.token).toBeDefined();
    customerToken = res.body.data.token;
  });

  it('enforces role authorization on product creation', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Unauthorized', category: 'Test', hsnSacCode: '998211', price: 1000 });
    expect(res.statusCode).toBe(403);
  });

  it('creates a product as ADMIN', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: `Legal Advisory ${Date.now()}`,
        category: 'Corporate Advisory',
        hsnSacCode: '998211',
        price: 10000,
        gstRate: 18,
        stock: 50,
      });
    expect(res.statusCode).toBe(201);
    productId = res.body.data.id;
  });

  it('adds item to cart and updates quantity', async () => {
    const addRes = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, quantity: 1 });
    expect(addRes.statusCode).toBe(200);
    cartItemId = addRes.body.data.items[0].id;

    const updRes = await request(app)
      .put(`/api/cart/items/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 2 });
    expect(updRes.statusCode).toBe(200);
    expect(updRes.body.data.subtotal).toBe(20000);
  });

  it('creates order, confirms it, and generates intra-state GST invoice', async () => {
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        billingAddress: 'Mumbai Office',
        shippingAddress: 'Mumbai Office',
        placeOfSupplyStateCode: '27',
        placeOfSupplyStateName: 'Maharashtra',
      });
    expect(orderRes.statusCode).toBe(201);
    orderId = orderRes.body.data.id;

    // Invalid transition PENDING -> DELIVERED
    const invalidRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELIVERED' });
    expect(invalidRes.statusCode).toBe(400);

    // Valid transition PENDING -> CONFIRMED
    const confirmRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONFIRMED' });
    expect(confirmRes.statusCode).toBe(200);
    expect(confirmRes.body.data.invoice).toBeDefined();
    invoiceId = confirmRes.body.data.invoice.id;
    expect(Number(confirmRes.body.data.invoice.cgstAmount)).toBe(1800);
    expect(Number(confirmRes.body.data.invoice.sgstAmount)).toBe(1800);
    expect(Number(confirmRes.body.data.invoice.igstAmount)).toBe(0);
  });

  it('requests a refund and approves it as ADMIN', async () => {
    const refRes = await request(app)
      .post('/api/refunds')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId, amount: 5000, reason: 'Scope change' });
    expect(refRes.statusCode).toBe(201);
    refundId = refRes.body.data.id;

    const appRes = await request(app)
      .patch(`/api/refunds/${refundId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'APPROVED', adminNotes: 'Approved by partner' });
    expect(appRes.statusCode).toBe(200);
    expect(appRes.body.data.status).toBe('APPROVED');
  });
});
